package com.kamp.kamp.service;

import com.kamp.kamp.model.Camp;
import com.kamp.kamp.model.User;
import com.kamp.kamp.repository.CampRepository;
import com.kamp.kamp.repository.UserRepository;
import com.kamp.kamp.model.JoinRequestStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CampService {

    @Autowired
    private CampRepository campRepository;

    @Autowired
    private UserRepository userRepository;

    public Camp createCamp(Camp camp) {
        return campRepository.save(camp);
    }

    public List<Camp> getAllCamps() {
        return campRepository.findAll();
    }

    public Optional<Camp> getCampById(Long id) {
        return campRepository.findById(id);
    }

    public List<Camp> getCampsByCreator(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı: " + userId));
        return campRepository.findByCreatedBy(user);
    }

    public List<Camp> getJoinedCamps(Long userId) {
        return campRepository.findJoinedCampsByUserId(userId, JoinRequestStatus.APPROVED);
    }
}