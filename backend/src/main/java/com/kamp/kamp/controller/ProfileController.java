package com.kamp.kamp.controller;

import com.kamp.kamp.model.Camp;
import com.kamp.kamp.model.User;
import com.kamp.kamp.repository.JoinRequestRepository;
import com.kamp.kamp.service.CampService;
import com.kamp.kamp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserService userService;
    private final CampService campService;
    private final JoinRequestRepository joinRequestRepository;

    public ProfileController(UserService userService,
                             CampService campService,
                             JoinRequestRepository joinRequestRepository) {
        this.userService = userService;
        this.campService = campService;
        this.joinRequestRepository = joinRequestRepository;
    }

    private ResponseEntity<?> unauthorized() {
        return ResponseEntity.status(401).body(Map.of("error", "Giriş yapmalısınız"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication auth) {
        if (auth == null || auth.getName() == null) return unauthorized();

        User user = userService.getByUsername(auth.getName());

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("createdAt", user.getCreatedAt());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-camps")
    public ResponseEntity<?> getMyCamps(Authentication auth) {
        if (auth == null || auth.getName() == null) return unauthorized();

        User user = userService.getByUsername(auth.getName());
        return ResponseEntity.ok(campService.getCampsByCreator(user.getId()));
    }

    @GetMapping("/joined-camps")
    public ResponseEntity<?> getJoinedCamps(Authentication auth) {
        if (auth == null || auth.getName() == null) return unauthorized();

        User user = userService.getByUsername(auth.getName());
        return ResponseEntity.ok(joinRequestRepository.findByUserId(user.getId()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserProfile(@PathVariable Long userId) {
        var u = userService.getById(userId);

        List<Camp> createdCamps = campService.getCampsByCreator(userId);
        List<Camp> joinedCamps = campService.getJoinedCamps(userId);

        Map<String, Object> userMap = new HashMap<>();
        userMap.put("id", u.getId());
        userMap.put("name", u.getName());
        userMap.put("username", u.getUsername());
        userMap.put("createdAt", u.getCreatedAt());

        Map<String, Object> response = new HashMap<>();
        response.put("user", userMap);
        response.put("createdCamps", createdCamps);
        response.put("joinedCamps", joinedCamps);

        return ResponseEntity.ok(response);
    }



}
