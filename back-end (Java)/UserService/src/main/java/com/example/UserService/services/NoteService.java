package com.example.UserService.services;

import com.example.UserService.models.Content;
import com.example.UserService.models.User;
import com.example.UserService.repos.NoteRepo;
import com.example.UserService.models.Note;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NoteService {

    @Autowired
    private NoteRepo noteRepo;
    @Autowired
    private UserService userService;
    @Autowired
    private ContentService contentService;

    public Note createNote(Long userId, Long contentId, Note note) {
        User user = userService.getUserById(userId);
        Content content = contentService.getContent(contentId);
        note.setUser(user);
        note.setContent(content);
        return noteRepo.save(note);
    }

    public Note getNoteById(Long userId, Long id) {
        Note note = noteRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Note not found with id: " + id));
        if (!note.getUser().getId().equals(userId)) {
            throw new EntityNotFoundException("Note not found with id: " + id + " for user: " + userId);
        }
        return note;
    }

    public List<Note> getAllNotes(Long userId) {
        User user = userService.getUserById(userId);
        return user.getNotes();
    }

    public Note updateNote(Long userId, Long id, Note noteDetails) {
        Note note = getNoteById(userId, id);
        note.setContent(noteDetails.getContent());
        note.setDiagramLink(noteDetails.getDiagramLink());
        return noteRepo.save(note);
    }

    public Note deleteNote(Long userId, Long id) {
        Note note = getNoteById(userId, id);
        noteRepo.delete(note);
        return note;
    }
}
