# SLO de l'API FlowSync: routes `/api/v1/tasks`

Objectif de niveau de service des routes de tâches de l'API. Les mesures viennent de l'instrumentation OpenTelemetry du backend (`@adonisjs/otel`), qui enregistre pour chaque requête HTTP sa route, son code de réponse et sa durée.

## Périmètre

Les 10 routes déclarées sous le préfixe `tasks` dans `backend/start/routes.ts`. Toutes passent par `middleware.auth()`.

| Méthode | Route | Contrôleur |
|---|---|---|
| GET | `/api/v1/tasks` | `Tasks.index` |
| POST | `/api/v1/tasks` | `Tasks.store` |
| GET | `/api/v1/tasks/trash` | `TaskTrash.index` |
| GET | `/api/v1/tasks/:id` | `Tasks.show` |
| DELETE | `/api/v1/tasks/:id` | `Tasks.destroy` |
| POST | `/api/v1/tasks/:id/restore` | `TaskTrash.restore` |
| PATCH | `/api/v1/tasks/:id/status` | `TaskStatuses.update` |
| PUT | `/api/v1/tasks/:id/due-date` | `TaskDueDates.update` |
| GET | `/api/v1/tasks/:id/comments` | `TaskComments.index` |
| POST | `/api/v1/tasks/:id/comments` | `TaskComments.store` |

Une route ajoutée plus tard au préfixe `tasks` entre dans le périmètre et dans les requêtes de ce document sans autre changement, car le filtre porte sur le préfixe. Il faut alors compléter ce tableau.

## 1. SLI

Fraction des requêtes vers les routes du périmètre qui répondent avec un code HTTP inférieur à 500 **et** en moins de 500 millisecondes.

```
            requêtes du périmètre avec code < 500 ET durée ≤ 500 ms
SLI  =  ─────────────────────────────────────────────────────────────
                    toutes les requêtes du périmètre
```

- **Numérateur** (requêtes « bonnes »): requêtes dont `http_response_status_code` n'est pas un 5xx et dont la durée tombe dans le bucket `le="0.5"` de l'histogramme de durée.
- **Dénominateur** (requêtes « valides »): toutes les requêtes du périmètre, quel que soit le code.
- Les 4xx comptent comme bonnes: un 401, un 404 ou un 422 est une réponse correcte à une requête incorrecte, pas une défaillance du service.
- Le bucket `le="0.5"` est inclusif (≤ 500 ms). L'écart avec « moins de 500 ms » strict est négligeable.

Requêtes PromQL sur les métriques que l'instrumentation exporte déjà (`http_server_request_duration_seconds_*`, étiquettes `http_route` et `http_response_status_code`), sur la fenêtre de 28 jours:

```promql
# Numérateur
sum(increase(http_server_request_duration_seconds_bucket{
  job="flowsync-api",
  http_route=~"/api/v1/tasks(/.*)?",
  http_response_status_code!~"5..",
  le="0.5"
}[28d]))

# Dénominateur
sum(increase(http_server_request_duration_seconds_count{
  job="flowsync-api",
  http_route=~"/api/v1/tasks(/.*)?"
}[28d]))
```

## 2. Objectif

**99 % du SLI, sur une fenêtre glissante de 28 jours.**

Autrement dit, au plus 1 % des requêtes du périmètre peuvent répondre en 5xx ou en plus de 500 ms sur les 28 derniers jours.

## 3. Budget d'erreur

Budget d'erreur = 100 % − 99 % = **1 % des requêtes**.

| | Valeur |
|---|---|
| Volume supposé sur 28 jours | 20 000 requêtes |
| Budget d'erreur | 1 % × 20 000 = **200 requêtes** |

> **Le volume de 20 000 requêtes est une hypothèse, pas une mesure.** Il faut le remplacer par le volume réel du périmètre sur 28 jours (la requête du dénominateur ci-dessus le donne) et recalculer le budget: `budget = 1 % × volume réel`. Tant que ce n'est pas fait, le chiffre de 200 requêtes n'a aucune valeur contractuelle.

Une requête « mauvaise » consomme une unité du budget, qu'elle soit lente ou en erreur 5xx. Quand les 200 requêtes sont consommées, l'objectif est violé.

## 4. Alerte

Une seule alerte, formulée comme ce que remarque la personne qui utilise FlowSync:

> **Les tâches ne répondent pas correctement: plus de 6 % des requêtes sur les tâches ont échoué (erreur serveur) ou ont mis plus de 500 ms pendant les 6 dernières heures.**

**Condition de déclenchement.** Le rythme de consommation du budget (burn rate) est supérieur ou égal à 6 sur 6 heures. Un burn rate de 1 épuise le budget exactement au bout des 28 jours, donc à 6 il serait épuisé en 28 / 6 ≈ 4,7 jours, bien avant la fin de la fenêtre.

```promql
1 - (
  sum(rate(http_server_request_duration_seconds_bucket{
    job="flowsync-api", http_route=~"/api/v1/tasks(/.*)?",
    http_response_status_code!~"5..", le="0.5"}[6h]))
  /
  sum(rate(http_server_request_duration_seconds_count{
    job="flowsync-api", http_route=~"/api/v1/tasks(/.*)?"}[6h]))
) >= 6 * 0.01
```

**Pourquoi ce seuil.** Avec environ 30 requêtes par heure (20 000 sur 28 jours), une fenêtre d'une heure déclencherait pour 2 requêtes ratées, alors qu'à 6 heures et 6 % il faut une dizaine de requêtes mauvaises (environ 5 % du budget) pour alerter, et une panne totale se détecte quand même en une vingtaine de minutes.

## Hors scope

- **Recherche de tâches par similarité: exclue.** Elle appelle un fournisseur externe dont la latence et la disponibilité ne dépendent pas de FlowSync. Elle mérite son propre objectif avec son propre budget d'erreur, pour que ses lenteurs ne consomment pas le budget des routes de tâches et inversement.
- **Authentification** (`/api/v1/auth/*`) et **profil** (`/api/v1/account/*`): hors périmètre de ce document.
- `/health`, `/` et la documentation OpenAPI: hors périmètre.
