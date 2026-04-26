package com.kamp.kamp.controller;

import com.kamp.kamp.dto.JoinRequestDTO;
import com.kamp.kamp.model.JoinRequest;
import com.kamp.kamp.repository.JoinRequestRepository;
import com.kamp.kamp.repository.CampRepository;
import com.kamp.kamp.repository.UserRepository;
import com.kamp.kamp.model.JoinRequestStatus;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class JoinRequestController {

    private final JoinRequestRepository joinRequestRepository;
    private final CampRepository campRepository;
    private final UserRepository userRepository;

    @PostMapping("/join")
    public ResponseEntity<?> joinCamp(
            @RequestBody JoinRequestDTO request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            var camp = campRepository.findById(request.getCampId())
                    .orElseThrow(() -> new RuntimeException("Kamp bulunamadı"));

            var user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));
            var activeStatuses = java.util.List.of(JoinRequestStatus.PENDING, JoinRequestStatus.APPROVED);

            if (joinRequestRepository
                    .findFirstByUserIdAndCampIdAndStatusInOrderByCreatedAtDesc(user.getId(), camp.getId(), activeStatuses)
                    .isPresent()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Bu kampa zaten aktif bir katılım talebiniz bulunuyor"
                ));
            }
            if (joinRequestRepository.findByUserIdAndCampId(user.getId(), camp.getId()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Bu kampa zaten katılım talebiniz bulunuyor"
                ));
            }

            if (camp.getCreatedBy().getId().equals(user.getId())) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Kendi oluşturduğunuz kampa katılım talebi gönderemezsiniz"
                ));
            }

            JoinRequest jr = new JoinRequest();
            jr.setCamp(camp);
            jr.setUser(user);
            jr.setMessage(request.getMessage());
            jr.setItemsProvided(request.getItemsProvided());
            jr.setStatus(JoinRequestStatus.PENDING);

            if (request.getJoinStartDate() != null && !request.getJoinStartDate().isBlank()) {
                jr.setJoinStartDate(java.time.LocalDate.parse(request.getJoinStartDate()));
            }
            if (request.getJoinEndDate() != null && !request.getJoinEndDate().isBlank()) {
                jr.setJoinEndDate(java.time.LocalDate.parse(request.getJoinEndDate()));
            }

            return ResponseEntity.ok(joinRequestRepository.save(jr));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/join/requests/{campId}")
    public ResponseEntity<?> getJoinRequests(
            @PathVariable Long campId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            var camp = campRepository.findById(campId)
                    .orElseThrow(() -> new RuntimeException("Kamp bulunamadı"));

            var user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            if (!camp.getCreatedBy().getId().equals(user.getId())) {
                return ResponseEntity.status(403).body(Map.of(
                        "error", "Bu kampın isteklerini görme yetkiniz yok"
                ));
            }

            return ResponseEntity.ok(joinRequestRepository.findByCampId(campId));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/join/my-requests")
    public ResponseEntity<?> getMyRequests(@AuthenticationPrincipal UserDetails userDetails) {
        var user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

        return ResponseEntity.ok(joinRequestRepository.findByUserId(user.getId()));
    }

    @PutMapping("/join/accept/{requestId}")
    public ResponseEntity<?> acceptJoinRequest(
            @PathVariable Long requestId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            var req = joinRequestRepository.findById(requestId)
                    .orElseThrow(() -> new RuntimeException("İstek bulunamadı"));

            var user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            if (!req.getCamp().getCreatedBy().getId().equals(user.getId())) {
                return ResponseEntity.status(403).body(Map.of(
                        "error", "Bu isteği onaylama yetkiniz yok"
                ));
            }

            req.setStatus(JoinRequestStatus.APPROVED);
            return ResponseEntity.ok(joinRequestRepository.save(req));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/join/reject/{requestId}")
    public ResponseEntity<?> rejectJoinRequest(
            @PathVariable Long requestId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            var req = joinRequestRepository.findById(requestId)
                    .orElseThrow(() -> new RuntimeException("İstek bulunamadı"));

            var user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            if (!req.getCamp().getCreatedBy().getId().equals(user.getId())) {
                return ResponseEntity.status(403).body(Map.of(
                        "error", "Bu isteği reddetme yetkiniz yok"
                ));
            }

            req.setStatus(JoinRequestStatus.REJECTED);
            return ResponseEntity.ok(joinRequestRepository.save(req));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    @PutMapping("/join/cancel/{requestId}")
    public ResponseEntity<?> cancelJoinRequest(
            @PathVariable Long requestId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        try {
            var req = joinRequestRepository.findById(requestId)
                    .orElseThrow(() -> new RuntimeException("İstek bulunamadı"));

            var user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            // sadece isteği atan kişi iptal edebilir
            if (!req.getUser().getId().equals(user.getId())) {
                return ResponseEntity.status(403).body(Map.of("error", "Bu isteği iptal edemezsiniz"));
            }

            // sadece beklemedeyse iptal edilsin
            if (req.getStatus() != JoinRequestStatus.PENDING) {
                return ResponseEntity.badRequest().body(Map.of("error", "Sadece beklemedeki istek iptal edilebilir"));
            }

            req.setStatus(JoinRequestStatus.CANCELED);
            return ResponseEntity.ok(joinRequestRepository.save(req));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @Data
    public static class JoinRequestRequest {
        private Long campId;
        private String message;
        private List<String> itemsProvided;
    }
}
