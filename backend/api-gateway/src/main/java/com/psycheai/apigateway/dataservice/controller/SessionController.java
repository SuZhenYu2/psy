package com.psycheai.apigateway.dataservice.controller;

import com.psycheai.apigateway.dataservice.model.AssessmentSession;
import com.psycheai.apigateway.dataservice.service.SessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    @Autowired
    private SessionService sessionService;

    @PostMapping
    public ResponseEntity<AssessmentSession> createSession(@RequestBody AssessmentSession session) {
        // 使用默认userId
        String userId = "default-user";
        AssessmentSession createdSession = sessionService.createSession(session, userId);
        return ResponseEntity.ok(createdSession);
    }

    @GetMapping
    public ResponseEntity<List<AssessmentSession>> getSessions() {
        // 获取所有会话，不需要userId
        List<AssessmentSession> sessions = sessionService.getSessions();
        return ResponseEntity.ok(sessions);
    }

    @GetMapping("/scale/{scaleId}")
    public ResponseEntity<List<AssessmentSession>> getSessionsByScaleId(@PathVariable String scaleId) {
        // 根据量表ID获取所有会话，不需要userId
        List<AssessmentSession> sessions = sessionService.getSessionsByScaleId(scaleId);
        return ResponseEntity.ok(sessions);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AssessmentSession> getSessionById(@PathVariable String id) {
        // 根据ID获取会话，不需要userId验证
        Optional<AssessmentSession> session = sessionService.getSessionById(id);
        return session.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<AssessmentSession> updateSession(@PathVariable String id, @RequestBody AssessmentSession session) {
        // 使用默认userId
        String userId = "default-user";
        session.setId(id);
        AssessmentSession updatedSession = sessionService.updateSession(session, userId);
        return ResponseEntity.ok(updatedSession);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSession(@PathVariable String id) {
        // 使用默认userId
        String userId = "default-user";
        sessionService.deleteSession(id, userId);
        return ResponseEntity.noContent().build();
    }
}
