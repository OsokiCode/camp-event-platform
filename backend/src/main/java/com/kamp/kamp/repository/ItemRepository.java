package com.kamp.kamp.repository;

import com.kamp.kamp.model.Item;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByCampId(Long campId);
}
