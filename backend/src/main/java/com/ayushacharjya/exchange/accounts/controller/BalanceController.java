package com.ayushacharjya.exchange.accounts.controller;

import com.ayushacharjya.exchange.accounts.dto.BalanceResponse;
import com.ayushacharjya.exchange.accounts.service.AccountService;
import com.ayushacharjya.exchange.users.service.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/balances")
@RequiredArgsConstructor
public class BalanceController {

    private final AccountService accountService;

    @GetMapping
    public List<BalanceResponse> balances(@AuthenticationPrincipal AuthenticatedUser user) {
        return accountService.balances(user.accountId());
    }
}
