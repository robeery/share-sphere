package com.paw.sharesphere.repository;

import com.paw.sharesphere.model.SphereMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

public interface SphereMemberRepository extends JpaRepository<SphereMember, Long> {
    @Modifying
    @Transactional
    @Query("DELETE FROM SphereMember sm WHERE sm.id = :id")
    void deleteByIdForce(Long id);
}