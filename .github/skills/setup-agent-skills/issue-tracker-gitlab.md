# Issue tracker: GitLab

Issues en PRD's voor deze repo leven als GitLab issues. Gebruik de `glab` CLI voor alle operaties.

## Conventies

- **Issue aanmaken**: `glab issue create --title "..." --description "..."`
- **Issue lezen**: `glab issue view <nummer> --comments`
- **Issues lijsten**: `glab issue list --all`
- **Comment plaatsen**: `glab issue note <nummer> --message "..."`
- **Labels toevoegen of verwijderen**: `glab issue update <nummer> --label-add "..."` en `--label-remove "..."`
- **Issue sluiten**: `glab issue close <nummer>`

Leid de repo af uit `git remote -v` of de huidige GitLab projectconfig.

## Als een skill zegt "publish to the issue tracker"

Maak een GitLab issue aan.

## Als een skill zegt "fetch the relevant ticket"

Gebruik `glab issue view <nummer> --comments`.