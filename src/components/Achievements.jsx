import { useState, useEffect, useMemo, memo } from 'react';
import { Github, Code2, Trophy, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import statsData from '../data/github-stats.json';
import { PROFILE, HACKERRANK_PROFILE } from '../data/portfolioData';

const ACCENT_HEX_MAP = {
  cyan: '00b8d4',
  violet: '8B5CF6',
  emerald: '10B981',
};

const Achievements = memo(({ accent = 'cyan' }) => {
  const [ghStats, setGhStats] = useState({
    repos: statsData?.repo_count ?? 18,
    stars: statsData?.total_stars ?? 9,
  });

  const [lcStats, setLcStats] = useState({
    total: '200+',
    easy: 100,
    medium: 80,
    hard: 25,
    isLive: false,
  });

  const [hrImgFailed, setHrImgFailed] = useState(false);
  const [ghChartFailed, setGhChartFailed] = useState(false);

  const languages = useMemo(() => {
    const raw = statsData?.top_languages || {
      JavaScript: 5,
      HTML: 3,
      Python: 2,
      'Jupyter Notebook': 1,
    };
    const sum = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(raw)
      .map(([name, count]) => ({
        name,
        percent: Number(((count / sum) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.percent - a.percent);
  }, []);

  useEffect(() => {
    let active = true;

    // Live GitHub Repo Count
    fetch('https://api.github.com/users/Hridayesh68')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.public_repos) {
          setGhStats((prev) => ({ ...prev, repos: d.public_repos }));
        }
      })
      .catch(() => {});

    // Live LeetCode Solved Count (with 2.5s timeout so UI never stalls)
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);

    fetch('https://alfa-leetcode-api.onrender.com/hridayeshdebsarma6/solved', {
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (active && typeof d?.solvedProblem === 'number') {
          setLcStats({
            total: d.solvedProblem,
            easy: d.easySolved ?? d.easy ?? 100,
            medium: d.mediumSolved ?? d.medium ?? 80,
            hard: d.hardSolved ?? d.hard ?? 25,
            isLive: true,
          });
        }
      })
      .catch(() => {})
      .finally(() => window.clearTimeout(timer));

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  const chartHex = ACCENT_HEX_MAP[accent] || ACCENT_HEX_MAP.cyan;

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="reveal-on-scroll rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-sm accent-text uppercase">
          CODING TELEMETRY &amp; COMPETITIVE STATS
        </span>
        <h2
          id="achievements-heading"
          className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
        >
          Achievements &amp; Activity Metrics
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
          Problem-solving benchmarks, open-source repository breakdown, and verified competitive programming badges across LeetCode, GitHub, and HackerRank.
        </p>
      </div>

      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
        {[
          { label: 'Problems Solved', value: `${lcStats.total}` },
          { label: 'HackerRank Rating', value: '5★ (Python/C++)' },
          { label: 'GitHub Repositories', value: `${ghStats.repos}+` },
          { label: 'Projects & Games', value: '7 Shipped' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {kpi.label}
            </div>
            <div className="font-title text-title-lg accent-text tabular-nums mt-0.5">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* 3-Column Platform Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
        {/* Card 1: LeetCode */}
        <article className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 size={18} className="accent-text" aria-hidden="true" />
                <h3 className="font-title text-title-lg">LeetCode</h3>
              </div>
              <a
                href={PROFILE.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-mono-sm accent-text hover:underline focus-accent rounded"
              >
                <span>Profile</span>
                <ArrowUpRight size={13} />
              </a>
            </header>

            <div className="flex items-baseline justify-between p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Total Solved
              </span>
              <span className="font-display text-headline-md accent-text tabular-nums">
                {lcStats.total}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-center">
                <div className="font-mono text-mono-sm text-neon-emerald tabular-nums">
                  {lcStats.isLive ? lcStats.easy : 'Easy'}
                </div>
                <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lcStats.isLive ? 'Easy' : 'Core'}
                </div>
              </div>
              <div className="p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-center">
                <div className="font-mono text-mono-sm text-light-tertiary dark:text-dark-tertiary tabular-nums">
                  {lcStats.isLive ? lcStats.medium : 'Med'}
                </div>
                <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lcStats.isLive ? 'Medium' : 'DSA'}
                </div>
              </div>
              <div className="p-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-center">
                <div className="font-mono text-mono-sm text-neon-violet tabular-nums">
                  {lcStats.isLive ? lcStats.hard : 'Hard'}
                </div>
                <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lcStats.isLive ? 'Hard' : 'Graphs'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>5+ Contests</span>
            <span className="accent-text">Top 15–20% Global</span>
          </div>
        </article>

        {/* Card 2: GitHub Languages */}
        <article className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Github size={18} className="accent-text" aria-hidden="true" />
                <h3 className="font-title text-title-lg">GitHub Breakdown</h3>
              </div>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-mono-sm accent-text hover:underline focus-accent rounded"
              >
                <span>@Hridayesh68</span>
                <ArrowUpRight size={13} />
              </a>
            </header>

            <div className="flex flex-col gap-3">
              {languages.map((lang) => (
                <div key={lang.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-mono text-mono-sm">
                    <span className="text-light-on-surface dark:text-dark-on-surface">
                      {lang.name}
                    </span>
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {lang.percent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${lang.percent}%`,
                        backgroundColor: 'var(--accent-hex)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>{ghStats.repos} Public Repos</span>
            <span>{ghStats.stars} Stars Earned</span>
          </div>
        </article>

        {/* Card 3: HackerRank Verified Skills & Badges */}
        <article className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover-accent-border flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy size={18} className="accent-text" aria-hidden="true" />
                <h3 className="font-title text-title-lg">HackerRank</h3>
              </div>
              <a
                href={HACKERRANK_PROFILE.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-mono-sm accent-text hover:underline focus-accent rounded"
              >
                <span>5★ Profile</span>
                <ArrowUpRight size={13} />
              </a>
            </header>

            {!hrImgFailed && (
              <a
                href={HACKERRANK_PROFILE.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-2.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
              >
                <img
                  src={HACKERRANK_PROFILE.badgeUrl}
                  alt="HackerRank problem solving badges"
                  loading="lazy"
                  onError={() => setHrImgFailed(true)}
                  className="w-full h-auto object-contain max-h-28 mx-auto"
                />
              </a>
            )}

            <div className="flex flex-col gap-2">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                VERIFIED SKILLS &amp; TESTS
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ...HACKERRANK_PROFILE.verifiedSkills,
                  ...HACKERRANK_PROFILE.certifications,
                ].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm"
                  >
                    <CheckCircle2 size={11} className="accent-text" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>@{HACKERRANK_PROFILE.username}</span>
            <span className="accent-text">{HACKERRANK_PROFILE.rating}</span>
          </div>
        </article>
      </div>

      {/* GitHub Contribution Activity Strip */}
      {!ghChartFailed && (
        <div className="p-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-mono-sm accent-text uppercase">
              GITHUB CONTRIBUTION CALENDAR · @HRIDAYESH68
            </span>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover-accent-text focus-accent rounded"
            >
              <span>View full commit log</span>
              <ArrowUpRight size={13} />
            </a>
          </div>
          <div className="w-full overflow-x-auto py-1">
            <img
              src={`https://ghchart.rshah.org/${chartHex}/Hridayesh68`}
              alt="Hridayesh Deb Sarma GitHub contribution calendar"
              loading="lazy"
              onError={() => setGhChartFailed(true)}
              className="w-full min-w-[640px] h-auto object-contain opacity-95"
            />
          </div>
        </div>
      )}
    </section>
  );
});

export default Achievements;
