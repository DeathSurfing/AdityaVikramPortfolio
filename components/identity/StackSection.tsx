import { stackSummary } from '@/data/identity';
import { Section } from './Section';
import StackTable from './StackTable';

export default function StackSection() {
  return (
    <Section
      id="stack"
      hm={2}
      index="02"
      label="// tools I use"
      drawing="sleep"
      intro={
        <>
          <p>{stackSummary}</p>
          <p className="section-note">
            Each group links to a shipped artifact, so you can check depth instead of taking the
            label at face value.
          </p>
        </>
      }
    >
      <StackTable />
    </Section>
  );
}
