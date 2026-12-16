"use client";
import { Chip, toggle } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";

const GROUPS: Record<string, string[]> = {
  "General": ["Free Wi-Fi", "Air conditioning", "Heating", "Washing machine", "Lift", "Desk"],
  "Cooking and cleaning": ["Kitchen", "Kitchenette", "Refrigerator", "Microwave", "Electric kettle", "Daily housekeeping"],
  "Entertainment": ["Flat-screen TV", "Streaming service", "Swimming pool", "Games room", "Fitness centre"],
  "Outside and view": ["Balcony", "Garden", "Terrace", "City view", "Barbecue"],
  "Safety": ["Smoke alarms", "Fire extinguishers", "First-aid kit", "CCTV in common areas"],
};

export default function FacilitiesStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="facilities" lead="Select everything you offer. Many guests search by facilities.">
      {Object.entries(GROUPS).map(([g, items]) => (
        <div key={g} className="panel">
          <h2>{g}</h2>
          <div className="row-wrap">{items.map((f) => <Chip key={f} on={data.facilities.includes(f)} onClick={() => update({ facilities: toggle(data.facilities, f) })}>{f}</Chip>)}</div>
        </div>
      ))}
    </ListingStep>
  );
}
