import portrait from "../assets/portrait.jpg";
function Portrait() {
  return (
    <div className="portrait-wrapper">
      <div className="portrait-background">
        CREATE
      </div>

      <img
        src={portrait}
        alt="Developer portrait"
        className="portrait-image"
      />

      <div className="light-overlay"></div>

      <div className="portrait-foreground">
        DEVELOPER
      </div>
    </div>
  );
}



export default Portrait;