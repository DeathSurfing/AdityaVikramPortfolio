import Hero from '@/components/identity/Hero';
import AboutBlurb from '@/components/identity/AboutBlurb';
import ContactClose from '@/components/identity/ContactLinks';
import StackSection from '@/components/identity/StackSection';
import StorySection from '@/components/identity/StorySection';
import ProjectsSection from '@/components/identity/ProjectsSection';
import BlogTeaser from '@/components/identity/BlogTeaser';
import ContributionsSection from '@/components/identity/ContributionsSection';
import IdentityFooter from '@/components/identity/IdentityFooter';

export default function HomePage() {
  return (
    <>
      <main id="main" tabIndex={-1} className="page-main home">
        <Hero />
        <AboutBlurb />
        <StackSection />
        <StorySection />
        <ProjectsSection />
        <BlogTeaser />
        <ContributionsSection />
      </main>
      <IdentityFooter close={<ContactClose index="07" />} />
    </>
  );
}
