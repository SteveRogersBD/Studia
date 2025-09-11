package com.example.UserService.config;

import com.google.api.client.util.Value;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.FileInputStream;
import java.io.IOException;

@Configuration
public class FirebaseConfig {

    @Value("${firebase.bucket}")
    private String bucket;
    @Value("${firebase.config}")
    private String config;
    @PostConstruct
    public void initializeFirebase() throws IOException {
        // Initialize Firebase only once
        if (FirebaseApp.getApps().isEmpty()) { // Check if Firebase is already initialized
            FileInputStream serviceAccount =
                    new FileInputStream("D:\\gpthackathon\\back-end (Java)\\UserService\\firebase.json");
            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                    .setStorageBucket("studia-6a5bf.firebasestorage.app")
                    .build();
            FirebaseApp.initializeApp(options); // Initialize the default FirebaseApp
        }
    }
}
