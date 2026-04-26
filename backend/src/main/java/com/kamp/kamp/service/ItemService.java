package com.kamp.kamp.service;

import com.kamp.kamp.model.Camp;
import com.kamp.kamp.model.Item;
import com.kamp.kamp.model.User;
import com.kamp.kamp.repository.CampRepository;
import com.kamp.kamp.repository.ItemRepository;
import com.kamp.kamp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ItemService {

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private CampRepository campRepository;

    @Autowired
    private UserRepository userRepository;

    public Item addItemToCamp(Long campId, Item item, Long userId) {
        Optional<Camp> campOpt = campRepository.findById(campId);
        if (campOpt.isEmpty()) {
            throw new RuntimeException("Kamp bulunamadı");
        }

        Camp camp = campOpt.get();
        item.setCamp(camp);

        if (userId != null) {
            Optional<User> userOpt = userRepository.findById(userId);
            userOpt.ifPresent(item::setProvidedBy);
        }

        return itemRepository.save(item);
    }

    public List<Item> getItemsByCamp(Long campId) {
        return itemRepository.findByCampId(campId);
    }
}
