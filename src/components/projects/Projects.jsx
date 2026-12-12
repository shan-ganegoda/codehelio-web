import React from 'react'
import './Projects.css'

// Portfolio / case studies. Add new projects to this list.
//
// `stats` and `quote` are only shown when filled in, so the section is safe to publish as is.
// TODO(CodeHelio): add real numbers from Firebase / Google Analytics, e.g.
//   stats: [{ value: '5,000+', label: 'students helped' }, { value: '5', label: 'intake years covered' }]
// TODO(CodeHelio): add a real student quote, e.g.
//   quote: { text: '...', author: 'BIT student, 2024 intake' }
const projects = [
  {
    name: 'BIT GPA Calculator',
    type: 'Web app · Education',
    url: 'https://bit-gpacalculator.web.app/',
    problem:
      'BIT students had to work out their GPA and progression by hand from long handbook rules that change with every intake year, which is slow and easy to get wrong.',
    solution:
      'We built a free web app that encodes the 2022 to 2026 BIT handbook rules. Students pick their intake year and grades and instantly see level and cumulative GPA, pass/fail and degree checks, and progress charts. Grades stay private in the browser.',
    result:
      'Live since 2023 and updated for every new handbook, most recently in November 2026, with automated tests and deployment.',
    tech: ['Angular', 'Angular Material', 'Chart.js', 'Firebase Hosting', 'GitHub Actions'],
    stats: [],
    quote: null,
  },
]

const Projects = () => {
  return (
    <section className="projects__section" id="projects">
      <div className="projects__head">
        <h2><span>Our</span> Work</h2>
        <p>Real products we have built, shipped and kept running.</p>
      </div>

      <div className="projects__list">
        {projects.map((p) => (
          <article className="project__card" key={p.name}>
            <div className="project__top">
              <div>
                <p className="project__type">{p.type}</p>
                <h3 className="project__name">{p.name}</h3>
              </div>
              <a className="project__link" href={p.url} target="_blank" rel="noopener noreferrer">
                View live <i className="uil uil-external-link-alt"></i>
              </a>
            </div>

            {p.stats.length > 0 && (
              <div className="project__stats">
                {p.stats.map((s) => (
                  <div className="project__stat" key={s.label}>
                    <span className="stat__value">{s.value}</span>
                    <span className="stat__label">{s.label}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="project__body">
              <div>
                <h4>The problem</h4>
                <p>{p.problem}</p>
              </div>
              <div>
                <h4>What we built</h4>
                <p>{p.solution}</p>
              </div>
              <div>
                <h4>The result</h4>
                <p>{p.result}</p>
              </div>
            </div>

            {p.quote && (
              <blockquote className="project__quote">
                "{p.quote.text}"
                <cite>{p.quote.author}</cite>
              </blockquote>
            )}

            <ul className="project__tech">
              {p.tech.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </article>
        ))}

        <div className="project__cta">
          <h3>Have a process that is stuck in spreadsheets or paperwork?</h3>
          <p>Tell us about it. We will reply within one business day with ideas and a rough estimate.</p>
          <a href="#contact" className="btn__start">Get a free quote</a>
        </div>
      </div>
    </section>
  )
}

export default Projects
