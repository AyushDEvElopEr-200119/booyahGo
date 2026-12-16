"use client";
import { Field, Num, Table } from "@/components/hub/ui";
import { useListing } from "@/components/ListingContext";
import ListingStep from "@/components/ListingStep";
import { COMMISSION, inr, plural } from "@/lib/hub";

export default function PriceStep() {
  const { data, update } = useListing();
  return (
    <ListingStep path="price" lead="Set one price to start with. You can change it for weekends, seasons and single days later.">
      <div className="panel">
        <Field label="Price guests pay" hint={`For up to ${plural(data.guests, "guest")}, per night`}><Num prefix="₹" value={data.price} onChange={(price) => update({ price })} /></Field>
        {data.price > 0 && (
          <div style={{ marginTop: 22 }}>
            <Table>
              <tbody>
                <tr><td>Guest pays</td><td className="r">{inr(data.price)}</td></tr>
                <tr><td>Commission ({COMMISSION * 100}%)</td><td className="r">−{inr(data.price * COMMISSION)}</td></tr>
              </tbody>
              <tfoot><tr><td>You earn per night</td><td className="r">{inr(data.price * (1 - COMMISSION))}</td></tr></tfoot>
            </Table>
          </div>
        )}
      </div>
    </ListingStep>
  );
}
