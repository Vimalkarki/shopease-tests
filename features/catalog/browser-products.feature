@US-201 @catalog
Feature: Browse products
  As a visitor
  I want to see a product list
  So that I can pick what to buy

  @smoke @regression
  Scenario: Visitor sees the product list on the home page
    Given I open the ShopEase home page
    Then I see the product list

  @regression
  Scenario: Out-of-stock products are marked as sold out
    Given I open the ShopEase home page
    Then the product "Gaming Mouse" shows a "Sold out" badge
    And the product "Gaming Mouse" cannot be added to the cart

  @regression
  Scenario: In-stock products can be added to the cart
    Given I open the ShopEase home page
    Then the product "Classic White T-Shirt" can be added to the cart
