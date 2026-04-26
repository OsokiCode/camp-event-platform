package com.kamp.kamp.controller;

import com.kamp.kamp.dto.CreateCampRequestDTO;
import com.kamp.kamp.model.Camp;
import com.kamp.kamp.model.CampStatus;
import com.kamp.kamp.model.User;
import com.kamp.kamp.repository.CampRepository;
import com.kamp.kamp.repository.UserRepository;
import com.kamp.kamp.repository.JoinRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/camps")
@RequiredArgsConstructor
public class CampController {

    private final CampRepository campRepository;
    private final UserRepository userRepository;
    private final JoinRequestRepository joinRequestRepository;

    @PostMapping("/add")
    public ResponseEntity<Camp> addCamp(
            @RequestBody CreateCampRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Camp camp = new Camp();
        camp.setTitle(request.getTitle());
        camp.setDescription(request.getDescription());
        camp.setLocation(request.getLocation());

        camp.setStartDate(LocalDate.parse(request.getStartDate()));
        camp.setEndDate(LocalDate.parse(request.getEndDate()));

        camp.setCreatedBy(user);

        return ResponseEntity.ok(campRepository.save(camp));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Camp>> getAllCamps() {
        return ResponseEntity.ok(
                campRepository.findByStatus(CampStatus.ACTIVE)
        );
    }


    @GetMapping("/{id}")
    public ResponseEntity<Camp> getCampById(@PathVariable Long id) {
        Camp camp = campRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Camp not found"));
        return ResponseEntity.ok(camp);
    }

    @GetMapping("/{campId}/participants")
    public ResponseEntity<?> getParticipants(@PathVariable Long campId) {
        var requests = joinRequestRepository.findByCampIdAndStatus(
                campId, com.kamp.kamp.model.JoinRequestStatus.APPROVED
        );
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/{campId}/participant-count")
    public ResponseEntity<Integer> getParticipantCount(@PathVariable Long campId) {
        int count = joinRequestRepository.countByCampIdAndStatus(
                campId, com.kamp.kamp.model.JoinRequestStatus.APPROVED
        );
        return ResponseEntity.ok(count);
    }

    @GetMapping("/my-camps")
    public ResponseEntity<List<Camp>> getMyCamps(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Camp> camps = campRepository.findByCreatedBy(user);

        return ResponseEntity.ok(camps);
    }

    @PutMapping("/cancel/{campId}")
    public ResponseEntity<?> cancelCamp(
            @PathVariable Long campId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            Camp camp = campRepository.findById(campId)
                    .orElseThrow(() -> new RuntimeException("Kamp bulunamadı"));

            User user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            if (!camp.getCreatedBy().getId().equals(user.getId())) {
                return ResponseEntity.status(403).body(
                        Map.of("error", "Bu kampı iptal etme yetkiniz yok")
                );
            }

            if (camp.getStatus() == CampStatus.CANCELED) {
                return ResponseEntity.badRequest().body(
                        Map.of("error", "Kamp zaten iptal edilmiş")
                );
            }

            camp.setStatus(CampStatus.CANCELED);
            campRepository.save(camp);

            return ResponseEntity.ok(
                    Map.of("message", "Kamp başarıyla iptal edildi")
            );

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage())
            );
        }
    }

}