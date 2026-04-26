package com.kamp.kamp.repository;

import com.kamp.kamp.model.JoinRequest;
import com.kamp.kamp.model.JoinRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface JoinRequestRepository extends JpaRepository<JoinRequest, Long> {

    List<JoinRequest> findByCampId(Long campId);

    Optional<JoinRequest> findByUserIdAndCampId(Long userId, Long campId);

    List<JoinRequest> findByUserId(Long userId);

    int countByCampIdAndStatus(Long campId, JoinRequestStatus status);

    List<JoinRequest> findByCampIdAndStatus(Long campId, JoinRequestStatus status);

    Optional<JoinRequest> findFirstByUserIdAndCampIdAndStatusInOrderByCreatedAtDesc(
            Long userId, Long campId, Collection<JoinRequestStatus> statuses
    );

}
