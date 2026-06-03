# Issue tracker: GitHub

Issues en PRD's voor deze repo leven als GitHub issues. Gebruik de `gh` CLI voor alle operaties.

## Conventies

- **Issue aanmaken**: `gh issue create --title "..." --body "..."`
- **Issue lezen**: `gh issue view <nummer> --comments`
- **Issues lijsten**: `gh issue list --state open --json number,title,body,labels,comments`
- **Comment plaatsen**: `gh issue comment <nummer> --body "..."`
- **Labels toevoegen of verwijderen**: `gh issue edit <nummer> --add-label "..."` en `--remove-label "..."`
- **Issue sluiten**: `gh issue close <nummer> --comment "..."`

Leid de repo af uit `git remote -v`. `gh` doet dit automatisch wanneer het binnen een clone wordt uitgevoerd.

## Als een skill zegt "publish to the issue tracker"

Maak een GitHub issue aan.

## Als een skill zegt "fetch the relevant ticket"

Gebruik `gh issue view <nummer> --comments`.