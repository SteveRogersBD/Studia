# Use an official JDK runtime as a parent image
FROM eclipse-temurin:17-jdk

# Set working directory inside container
WORKDIR /app

# Copy built jar into container (adjust name if needed)
COPY target/*.jar app.jar

# Expose port (default Spring Boot port)
EXPOSE 8080

# Run the jar
ENTRYPOINT ["java", "-jar", "app.jar"]
