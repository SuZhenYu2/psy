I will update the Spring AI dependency management configuration in the project to resolve the build issue. Here's my plan:

1. **Modify backend/pom.xml**: 
   - Replace the old `spring-cloud-ai-dependencies` with the new `spring-ai-bom` from `org.springframework.ai` groupId
   - Update the version to 1.1.0 as suggested
   - Remove the obsolete `spring-cloud-ai.version` property
   - Add a new `spring-ai.version` property

2. **Check ai-service dependencies**: 
   - Verify if ai-service needs any Spring AI dependencies added
   - If needed, add the appropriate spring-ai-openai dependency

This change will resolve the dependency resolution issue by using the modern Spring AI BOM format, which is correctly maintained in the Maven repositories. The new groupId `org.springframework.ai` replaces the deprecated `org.springframework.cloud` for Spring AI dependencies.