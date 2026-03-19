import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import OutCall "http-outcalls/outcall";

actor {
  let apiKey = Map.empty<Principal, Text>();

  public query ({ caller }) func getApiKey() : async Text {
    switch (apiKey.get(caller)) {
      case (null) { "" };
      case (?key) { key };
    };
  };

  public shared ({ caller }) func setApiKey(key : Text) : async () {
    apiKey.add(caller, key);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func fetchStockData(ticker : Text) : async Text {
    switch (apiKey.get(caller)) {
      case (null) {
        Runtime.trap("No API key stored for user with principal: " # caller.toText());
      };
      case (?key) {
        let url = "https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED&symbol=" # ticker # "&outputsize=compact&apikey=" # key;
        await OutCall.httpGetRequest(url, [], transform);
      };
    };
  };
};
