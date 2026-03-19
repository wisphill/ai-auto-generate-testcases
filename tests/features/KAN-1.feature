Feature: Verify Thời sự section visibility on VnExpress

  Scenario: Customer views Thời sự section after navigating to VnExpress
    Given I am a customer
    When I navigate to "https://vnexpress.net"
    Then I should visually see the "Thời sự" section