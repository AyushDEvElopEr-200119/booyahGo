"use client";
import { useRouter } from "next/navigation";
import WizardShell from "@/components/WizardShell";
import WizardActions from "@/components/WizardActions";
import OptionCard from "@/components/OptionCard";
import { useListing } from "@/components/ListingContext";
import { CalendarIcon, CloseIcon, InfoIcon, ListIcon } from "@/components/Icons";
import { BRAND } from "@/lib/brand";

export default function ChannelManagerStep() {
  const router = useRouter();
  const { data, update, next } = useListing();
  return (
    <WizardShell progress={{ current: 0, subSteps: 6, subIndex: 5 }}>
      <main className="wz-body">
        <div className="wz-inner">
          <p className="eyebrow">Integrations</p>
          <h1 className="wz-title">Connect to a channel manager</h1>
          <p className="wz-lead">Do you want to connect this listing to your channel manager?</p>

          <div className="cm-info">
            <span className="ic"><InfoIcon size={20} style={{ color: "#fff" }} /></span>
            <p>
              A channel manager is a third-party tool that lets you manage rates and availability across different sites you might list your place on, including {BRAND}. If you&apos;re already using a channel manager, you can select &lsquo;Yes&rsquo; to connect it to your listing.
            </p>
          </div>

          <div className="opts" role="radiogroup">
            <OptionCard selected={data.channelManager === "yes"} onSelect={() => update({ channelManager: "yes" })} icon={<ListIcon size={28} style={{ color: "var(--green-800)" }} />} sub="We'll guide you through connecting it after setup">
              Yes, I will connect this listing to my channel manager
            </OptionCard>
            <OptionCard selected={data.channelManager === "no"} onSelect={() => update({ channelManager: "no" })} icon={<span style={{ position: "relative", color: "var(--amber)" }}><CalendarIcon size={28} /><CloseIcon size={12} style={{ position: "absolute", right: -4, bottom: -2 }} /></span>} sub="You can manage availability directly in Nook">
              No, I won&apos;t be using a channel manager at this time
            </OptionCard>
          </div>
          <div className="spacer-lg" />
        </div>
        <WizardActions back="/list-property/location" onContinue={() => router.push(next("/list-property/photos"))} />
      </main>
    </WizardShell>
  );
}
