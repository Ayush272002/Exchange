package com.ayushacharjya.exchange.accounts.repository;

import com.ayushacharjya.exchange.accounts.model.Balance;
import com.ayushacharjya.exchange.accounts.model.BalanceId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface BalanceRepository extends JpaRepository<Balance, BalanceId> {

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query(nativeQuery = true, value = """
            INSERT INTO balances (account_id, asset, available, reserved)
            VALUES (:accountId, :asset, :amount, 0)
            ON CONFLICT (account_id, asset)
            DO UPDATE SET available = balances.available + excluded.available
            """)
    void deposit(@Param("accountId") UUID accountId,
                 @Param("asset") String asset,
                 @Param("amount") long amount);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE Balance b
            SET b.available = b.available - :amount,
                b.reserved = b.reserved + :amount
            WHERE b.id = :id AND b.available >= :amount
            """)
    int reserve(@Param("id") BalanceId id, @Param("amount") long amount);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE Balance b
            SET b.available = b.available + :amount,
                b.reserved = b.reserved - :amount
            WHERE b.id = :id AND b.reserved >= :amount
            """)
    int release(@Param("id") BalanceId id, @Param("amount") long amount);

    List<Balance> findByIdAccountIdOrderByIdAsset(UUID accountId);
}
