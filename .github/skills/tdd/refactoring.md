# Refactor Candidates

Na een TDD-cyclus, kijk hiernaar:

- **Duplicatie** -> extract function of class
- **Long methods** -> breek op in private helpers, maar houd tests op de public interface
- **Shallow modules** -> combineer of verdiep
- **Feature envy** -> verplaats logica naar waar de data leeft
- **Primitive obsession** -> introduce value objects
- **Bestaande code** die door de nieuwe code zichtbaar problematisch wordt