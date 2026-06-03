"""
Python Cloud Functions codebase. Voor heavy data-processing, scraping, of
ML-libraries die niet goed in Node.js draaien (BeautifulSoup, pandas,
scikit-learn, …).

Registreer functions hier via re-export. Eén file per function in functions/.
"""
from firebase_admin import initialize_app

initialize_app()

# Re-exports — voeg hier nieuwe functions toe
from scrape_url import scrape_url  # noqa: F401, E402
