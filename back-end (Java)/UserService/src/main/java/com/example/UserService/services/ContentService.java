package com.example.UserService.services;

import com.example.UserService.repos.ContentRepo;
import com.example.UserService.models.Content;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ContentService {

    @Autowired
    private ContentRepo contentRepo;
    @Autowired
    private FirebaseStorageService storageService;

    public Content createContent(Content content) {
        return contentRepo.save(content);
    }

    public Content getContent(Long id) {
        return contentRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Content not found with id: " + id));
    }

    public List<Content> getAllContents() {
        return contentRepo.findAll();
    }

    public Content updateContent(Long id, Content contentDetails) {
        Content content = getContent(id);
        content.setType(contentDetails.getType());
        content.setLink(contentDetails.getLink());
        return contentRepo.save(content);
    }

    public void deleteContent(Long id) {
        Content content = getContent(id);
        contentRepo.delete(content);
    }

    public List<Content> getAllContent() {
        return contentRepo.findAll();
    }
}
