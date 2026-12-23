import { Link } from 'react-router-dom';
import studyDesk from '../../../assets/images/tila-study-desk.jpg';
import { Navbar } from '../../layout/navbar/Navbar';
import './LandingPage.css';

const tutorRoles = [
  {
    title: 'Explain confusing concepts',
    description: 'Ask about a lecture or reading. A tutor can break the idea into smaller steps and show which part of your material supports the explanation.',
  },
  {
    title: 'Guide you through problems',
    description: 'When you get stuck, ask for a hint or an example. Work through one step at a time so you can solve a similar problem on your own.',
  },
  {
    title: 'Check what you remember',
    description: 'Practice with questions drawn from your notes. Use the feedback to spot which topics you should review next.',
  },
];

export function LandingPage() {
  return (
    <div className="tila-public tila-landing">
      <a href="#landing-main" className="landing-skip-link">Skip to content</a>
      <Navbar />

      <main id="landing-main" tabIndex={-1}>
        <section className="landing-container landing-hero" aria-labelledby="landing-title">
          <div className="landing-hero__copy">
            <h1 id="landing-title">
              Study with <em>AI tutor agents.</em>
            </h1>
            <p>
              Tila is building AI tutors that work from your lecture notes and readings.
              Get a clearer explanation when you’re stuck, a hint when you need one,
              and practice to see what you’ve learned.
            </p>
            <Link className="landing-text-link" to="#use-cases">
              See how the tutors help <span aria-hidden="true">↓</span>
            </Link>
          </div>

          <img
            className="landing-hero__image"
            src={studyDesk}
            alt="An open notebook and pencil on a sunlit study desk"
            width={1200}
            height={1200}
            fetchPriority="high"
          />
        </section>

        <section id="use-cases" className="landing-workflow" tabIndex={-1} aria-labelledby="workflow-title">
          <div className="landing-container">
            <h2 id="workflow-title">How the AI tutors help you learn</h2>
            <ul className="landing-workflow__list">
              {tutorRoles.map(({ title, description }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="features" className="landing-container landing-example" tabIndex={-1} aria-labelledby="example-title">
          <div className="landing-example__copy">
            <h2 id="example-title">See a tutor walk through a problem</h2>
            <p>
              In this example, the tutor connects a student’s question to the
              course notes, then asks a follow-up to check their understanding.
            </p>
          </div>

          <figure className="landing-notebook">
            <figcaption className="landing-notebook__caption">
              <span>Physics</span>
              <span>Example tutoring session</span>
            </figcaption>
            <div className="landing-notebook__page">
              <h3>Why does doubling the force double the acceleration?</h3>
              <p>
                Use Newton’s second law. Acceleration equals net force divided
                by mass. If the mass stays the same, doubling the force doubles the acceleration.
              </p>
              <cite>Newton’s Second Law, Chapter 2</cite>
              <p className="landing-notebook__follow-up">
                <strong>Try it yourself.</strong> What happens to acceleration if you double the mass and keep the force the same?
              </p>
            </div>
          </figure>
        </section>
      </main>
    </div>
  );
}
