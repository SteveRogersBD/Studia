package com.example.UserService.controllers;

import com.example.UserService.models.Note;
import com.example.UserService.services.NoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/notes")
public class NoteController {
    
    
    @Autowired
    private NoteService noteService;

    @PostMapping
    public ResponseEntity<Note> createNote(@PathVariable Long userId,
                                           @RequestParam Long contentId,
                                           @RequestBody Note note) {
        return ResponseEntity.ok(noteService.createNote(userId, contentId, note));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Note> getNoteById(@PathVariable Long userId,
                                            @PathVariable Long id) {
        return ResponseEntity.ok(noteService.getNoteById(userId, id));
    }

    @GetMapping
    public ResponseEntity<List<Note>> getAllNotes(@PathVariable Long userId) {
        return ResponseEntity.ok(noteService.getAllNotes(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Note> updateNote(@PathVariable Long userId,
                                           @PathVariable Long id,
                                           @RequestBody Note note) {
        return ResponseEntity.ok(noteService.updateNote(userId, id, note));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Note> deleteNote(@PathVariable Long userId,
                                           @PathVariable Long id) {
        return ResponseEntity.ok(noteService.deleteNote(userId, id));
    }

}
