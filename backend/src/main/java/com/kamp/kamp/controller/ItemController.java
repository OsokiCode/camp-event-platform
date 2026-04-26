package com.kamp.kamp.controller;

import com.kamp.kamp.model.Camp;
import com.kamp.kamp.model.Item;
import com.kamp.kamp.model.User;
import com.kamp.kamp.repository.CampRepository;
import com.kamp.kamp.repository.UserRepository;
import com.kamp.kamp.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemRepository itemRepository;
    private final CampRepository campRepository;
    private  final UserRepository userRepository;

    @PostMapping("/{campId}/add")
    public ResponseEntity<?> addItem(@PathVariable Long campId,
                                     @RequestBody Item item,
                                     @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).body(Map.of("error","Giriş yapmalısınız"));

        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Camp camp = campRepository.findById(campId)
                .orElseThrow(() -> new RuntimeException("Camp not found"));

        item.setCamp(camp);
        item.setProvidedBy(user);
        return ResponseEntity.ok(itemRepository.save(item));
    }

    @GetMapping("/{campId}")
    public List<Item> getItemsByCamp(@PathVariable Long campId) {
        return itemRepository.findByCampId(campId);
    }
}
