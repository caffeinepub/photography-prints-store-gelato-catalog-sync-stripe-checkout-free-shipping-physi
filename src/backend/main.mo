import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import OutCall "http-outcalls/outcall";
import Stripe "stripe/stripe";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import List "mo:core/List";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
    email : ?Text;
    shippingAddress : ?Text;
  };

  public type PrintSize = {
    name : Text;
    widthCm : Float;
    heightCm : Float;
    priceCents : Nat;
  };

  public type Print = {
    id : Text;
    title : Text;
    description : Text;
    imageUrl : Text;
    sizes : [PrintSize];
  };

  public type StoreStatus = {
    lastGelatoSync : ?Int;
    lastGelatoSyncSuccessful : Bool;
  };

  public type CatalogSyncResponse = {
    status : Text;
    syncTime : Int;
    productCount : Nat;
  };

  public type GelatoProduct = {
    id : Text;
    name : Text;
    description : ?Text;
    price : Float;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let products = Map.empty<Text, Print>();
  var storeStatus : StoreStatus = {
    lastGelatoSync = null;
    lastGelatoSyncSuccessful = false;
  };

  var gelatoCatalog = List.empty<GelatoProduct>();
  var lastCatalogSyncTime : ?Time.Time = null;
  var lastCatalogSyncSuccessful = true;

  var configuration : ?Stripe.StripeConfiguration = null;

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Public query - guests can browse products
  public query ({ caller }) func getProducts() : async [Print] {
    products.values().toArray();
  };

  // Public query - guests need to know if Stripe is configured
  public query ({ caller }) func isStripeConfigured() : async Bool {
    configuration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    configuration := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (configuration) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can check session status");
    };
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func updateProduct(product : Print) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(productId);
  };

  public query ({ caller }) func getStoreStatus() : async StoreStatus {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view store status");
    };
    storeStatus;
  };

  // Public query - guests can browse catalog
  public query ({ caller }) func getGelatoCatalog() : async {
    products : [GelatoProduct];
    lastSyncTime : ?Int;
    lastSyncSuccessful : Bool;
  } {
    let lastSyncTime = switch (lastCatalogSyncTime) {
      case (null) { null };
      case (?time) { ?time };
    };
    {
      products = gelatoCatalog.toArray();
      lastSyncTime = lastSyncTime;
      lastSyncSuccessful = lastCatalogSyncSuccessful;
    };
  };

  // Admin-only - syncing catalog is an administrative operation
  public shared ({ caller }) func syncGelatoCatalog() : async CatalogSyncResponse {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can sync the catalog");
    };

    await performGelatoCatalogSync();

    let syncTime = switch (storeStatus.lastGelatoSync) {
      case (null) { 0 };
      case (?timestamp) { timestamp };
    };

    {
      status = if (storeStatus.lastGelatoSyncSuccessful) { "success" } else { "failed" };
      syncTime;
      productCount = products.size();
    };
  };

  func performGelatoCatalogSync() : async () {
    let url = "https://api.gelato.com/catalog";

    let response = await OutCall.httpGetRequest(url, [], transform);

    let currentTime = Time.now();
    switch (lastCatalogSyncTime) {
      case (null) { lastCatalogSyncTime := ?currentTime };
      case (?_) { lastCatalogSyncTime := ?currentTime };
    };
    lastCatalogSyncSuccessful := response.size() > 0;

    let newProducts = [
      {
        id = "sample1";
        name = "Sample Product 1";
        description = ?"Description for Sample Product 1";
        price = 29.95;
      },
      {
        id = "sample2";
        name = "Sample Product 2";
        description = ?"Description for Sample Product 2";
        price = 49.99;
      },
    ];

    gelatoCatalog := List.empty<GelatoProduct>();
    for (p in newProducts.vals()) {
      gelatoCatalog.add(p);
    };

    switch (lastCatalogSyncTime) {
      case (null) {
        storeStatus := {
          lastGelatoSync = null;
          lastGelatoSyncSuccessful = false;
        };
      };
      case (?timestamp) {
        storeStatus := {
          lastGelatoSync = ?timestamp;
          lastGelatoSyncSuccessful = lastCatalogSyncSuccessful;
        };
      };
    };
  };

  // Bootstrap function - intentionally no auth check for initial admin setup
  public shared ({ caller }) func bootstrapAdmin(adminToken : Text, userProvidedToken : Text) : async () {
    AccessControl.initialize(accessControlState, caller, adminToken, userProvidedToken);
  };

  // USER PROFILE MANAGEMENT (consolidated with main profile functions above)

  let userProfilesData = Map.empty<Principal, UserProfile>();

  public shared ({ caller }) func createUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    userProfilesData.add(caller, profile);
  };

  public query ({ caller }) func getUserProfileByCaller() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can retrieve own profiles");
    };
    userProfilesData.get(caller);
  };

  public query ({ caller }) func getUserProfileByPrincipal(requestedPrincipal : Principal) : async ?UserProfile {
    if (caller != requestedPrincipal and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or admin can view any profile");
    };
    userProfilesData.get(requestedPrincipal);
  };

  public shared ({ caller }) func updateUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    userProfilesData.add(caller, profile);
  };
};
