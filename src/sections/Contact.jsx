import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import ContactCard from '../components/cards/ContactCard';
import { contactChannels, sections } from '../data/site';

export default function Contact() {
  const { tag, title, description } = sections.contact;

  return (
    <Section id="iletisim">
      <Reveal>
        <SectionHeader index="07" tag={tag} title={title} description={description} />
      </Reveal>

      {/* Üç kanal yan yana eşit kartlar; düğmeler her kartın en altında aynı hizada durur */}
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {contactChannels.map((channel, index) => (
          <Reveal key={channel.id} delay={index * 90} className="h-full">
            <ContactCard channel={channel} primary={index === 0} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
