"use client";
import { Choices, Field, Num } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";

export default function ServicesStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="services" lead="Guests often ask about these two before they book.">
      <div className="panel">
        <h2>Breakfast</h2>
        <Choices cols label="Breakfast" value={data.breakfast} onChange={(breakfast) => update({ breakfast })} options={[{ value: "no", title: "Not offered" }, { value: "included", title: "Included", text: "Part of the room price" }, { value: "extra", title: "Costs extra" }]} />
        {data.breakfast === "extra" && <div className="mt"><Field label="Price per person, per day"><Num prefix="₹" value={data.breakfastPrice} onChange={(breakfastPrice) => update({ breakfastPrice })} /></Field></div>}
      </div>
      <div className="panel">
        <h2>Parking</h2>
        <Choices cols label="Parking" value={data.parking} onChange={(parking) => update({ parking })} options={[{ value: "no", title: "Not available" }, { value: "free", title: "Free" }, { value: "paid", title: "Costs extra" }]} />
        {data.parking === "paid" && <div className="mt"><Field label="Price per day"><Num prefix="₹" value={data.parkingPrice} onChange={(parkingPrice) => update({ parkingPrice })} /></Field></div>}
      </div>
    </ListingStep>
  );
}
