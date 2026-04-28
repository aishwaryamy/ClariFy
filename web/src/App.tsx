import { useEffect, useMemo, useState } from 'react';

import { ensurePlaidScript } from './plaid';
import {
  calculateSafeToSpend,
  createPlaidLinkToken,
  defaultFinanceState,
  exchangePlaidPublicToken,
  fetchLinkedAccounts,
  formatCurrency,
  formatDate,
  integrationConfig,
  isIsoDate,
  isNonNegativeNumber,
  isPositiveNumber,
  loadFinanceState,
  offsetDate,
  saveFinanceState,
  toAmount,
} from './lib';
import { Bill, FinanceState, Goal, SyncedAccount } from './types';

const tabs = ['Home', 'Planner', 'Connect', 'Settings'] as const;
type TabName = (typeof tabs)[number];

export default function App() {
  const [state, setState] = useState<FinanceState>(defaultFinanceState);
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>('Home');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [linking, setLinking] = useState(false);
  const [dailySpend, setDailySpend] = useState('');
  const [billName, setBillName] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDueDate, setBillDueDate] = useState(formatDate(offsetDate(new Date(), 14)));
  const [goalName, setGoalName] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [showOnboardingErrors, setShowOnboardingErrors] = useState(false);

  useEffect(() => {
    setState(loadFinanceState());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    saveFinanceState(state);
  }, [isHydrated, state]);

  const summary = useMemo(() => calculateSafeToSpend(state), [state]);

  const onboardingErrors = useMemo(
    () => ({
      monthlyIncome: isPositiveNumber(state.profile.monthlyIncome)
        ? ''
        : 'Enter a monthly income above 0.',
      currentBalance: isNonNegativeNumber(state.profile.currentBalance)
        ? ''
        : 'Enter a balance of 0 or more.',
      buffer: isNonNegativeNumber(state.profile.buffer) ? '' : 'Enter a buffer of 0 or more.',
      nextPaycheck: isIsoDate(state.profile.nextPaycheck)
        ? ''
        : 'Use YYYY-MM-DD for the paycheck date.',
    }),
    [state.profile]
  );

  const settingsErrors = useMemo(
    () => ({
      monthlyIncome: isPositiveNumber(state.profile.monthlyIncome)
        ? ''
        : 'Income must be above 0.',
      currentBalance: isNonNegativeNumber(state.profile.currentBalance)
        ? ''
        : 'Balance must be 0 or more.',
      buffer: isNonNegativeNumber(state.profile.buffer) ? '' : 'Buffer must be 0 or more.',
      nextPaycheck: isIsoDate(state.profile.nextPaycheck)
        ? ''
        : 'Use YYYY-MM-DD for the paycheck date.',
    }),
    [state.profile]
  );

  const upcomingBills = useMemo(
    () =>
      [...state.bills]
        .filter((bill) => bill.dueDate <= state.profile.nextPaycheck)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [state.bills, state.profile.nextPaycheck]
  );

  function updateProfile<K extends keyof FinanceState['profile']>(
    key: K,
    value: FinanceState['profile'][K]
  ) {
    setState((current) => ({
      ...current,
      profile: {
        ...current.profile,
        [key]: value,
      },
    }));
  }

  function finishOnboarding() {
    const hasErrors = Object.values(onboardingErrors).some(Boolean);
    setShowOnboardingErrors(true);

    if (hasErrors) {
      return;
    }

    updateProfile('isOnboarded', true);
    setNotice(
      'Your daily number is ready. Next, connect a bank to replace manual balances over time.'
    );
    setActiveTab('Home');
  }

  function addBill() {
    if (!billName.trim()) {
      setError('Give the bill a clear name.');
      return;
    }

    if (!isPositiveNumber(billAmount)) {
      setError('Enter a bill amount above 0.');
      return;
    }

    if (!isIsoDate(billDueDate)) {
      setError('Use YYYY-MM-DD for the due date.');
      return;
    }

    const bill: Bill = {
      id: `bill-${Date.now()}`,
      name: billName.trim(),
      amount: Number(billAmount.replace(/[^0-9.]/g, '')),
      dueDate: billDueDate,
    };

    setState((current) => ({ ...current, bills: [...current.bills, bill] }));
    setBillName('');
    setBillAmount('');
    setError('');
  }

  function addGoal() {
    if (!goalName.trim()) {
      setError('Give the goal a clear name.');
      return;
    }

    if (!isPositiveNumber(goalAmount)) {
      setError('Enter a monthly contribution above 0.');
      return;
    }

    const goal: Goal = {
      id: `goal-${Date.now()}`,
      name: goalName.trim(),
      monthlyAmount: Number(goalAmount.replace(/[^0-9.]/g, '')),
    };

    setState((current) => ({ ...current, goals: [...current.goals, goal] }));
    setGoalName('');
    setGoalAmount('');
    setError('');
  }

  function logSpend() {
    if (!isPositiveNumber(dailySpend)) {
      setError('Enter a spending amount above 0.');
      return;
    }

    const amount = toAmount(dailySpend);
    setState((current) => ({
      ...current,
      profile: {
        ...current.profile,
        currentBalance: String(Math.max(0, toAmount(current.profile.currentBalance) - amount)),
      },
    }));
    setDailySpend('');
    setError('');
  }

  async function refreshLinkedAccounts() {
    const accounts = await fetchLinkedAccounts();
    setState((current) => ({ ...current, syncedAccounts: accounts }));
    return accounts;
  }

  async function handleConnectPlaid() {
    if (!integrationConfig.apiBaseUrl) {
      setError('Set VITE_API_BASE_URL in web/.env before launching Plaid.');
      return;
    }

    setLinking(true);
    setError('');
    setNotice('');

    try {
      await ensurePlaidScript();
      const tokenResult = await createPlaidLinkToken();

      await new Promise<void>((resolve, reject) => {
        const handler = window.Plaid?.create({
          token: tokenResult.link_token,
          onSuccess: (publicToken) => {
            void (async () => {
              try {
                const exchange = await exchangePlaidPublicToken(publicToken);
                const accounts = await refreshLinkedAccounts();
                setNotice(
                  `Bank connected. ${exchange.accountCount} accounts were linked and ${accounts.length} accounts are now available in the dashboard.`
                );
                setActiveTab('Connect');
                resolve();
              } catch (linkError) {
                reject(linkError);
              }
            })();
          },
          onExit: (plaidError) => {
            if (plaidError) {
              reject(
                new Error(
                  plaidError.display_message ??
                    plaidError.error_message ??
                    'Plaid exited with an error.'
                )
              );
              return;
            }

            resolve();
          },
        });

        if (!handler) {
          reject(new Error('Plaid Link did not initialize correctly.'));
          return;
        }

        handler.open();
      });
    } catch (linkError) {
      setError(linkError instanceof Error ? linkError.message : 'Unknown Plaid error');
    } finally {
      setLinking(false);
    }
  }

  useEffect(() => {
    if (!isHydrated || !integrationConfig.apiBaseUrl) {
      return;
    }

    void refreshLinkedAccounts().catch(() => {
      // Ignore background refresh failures until the user actively uses Connect.
    });
  }, [isHydrated]);

  return (
    <div className="shell">
      <div className="backdrop backdrop-one" />
      <div className="backdrop backdrop-two" />
      <main className="app-frame">
        <section className="hero-panel">
          <p className="eyebrow">Daily Money Clarity</p>
          <h1>Turn bank chaos into one honest daily number.</h1>
          <p className="hero-copy">
            Keep the product direction, drop the App Store friction. This web version preserves
            your budgeting flow, linked-account sync, and planning model in a browser-first shell.
          </p>
          <div className="hero-band">
            <div>
              <span>Safe today</span>
              <strong>{formatCurrency(summary.safeToSpend)}</strong>
            </div>
            <div>
              <span>Days to paycheck</span>
              <strong>{summary.daysToPaycheck}</strong>
            </div>
            <div>
              <span>Linked accounts</span>
              <strong>{state.syncedAccounts.length}</strong>
            </div>
          </div>
        </section>

        <section className="content-panel">
          <nav className="tab-strip" aria-label="Primary navigation">
            {tabs.map((tab) => {
              const isLocked = !state.profile.isOnboarded && tab !== 'Home';

              return (
                <button
                  key={tab}
                  className={
                    tab === activeTab ? 'tab active' : isLocked ? 'tab locked' : 'tab'
                  }
                  onClick={() => setActiveTab(tab)}
                  type="button"
                  disabled={isLocked}
                  title={isLocked ? 'Finish quick setup to unlock this area.' : undefined}
                >
                  {tab}
                </button>
              );
            })}
          </nav>

          {!state.profile.isOnboarded ? (
            <p className="tab-hint">
              Finish quick setup to unlock Planner, Connect, and Settings.
            </p>
          ) : null}

          {notice ? <div className="banner success">{notice}</div> : null}
          {error ? <div className="banner error">{error}</div> : null}

          {!state.profile.isOnboarded ? (
            <section className="panel stack">
              <div>
                <p className="section-kicker">Step 1</p>
                <h2>Quick setup</h2>
                <p className="muted">
                  Enter only the minimum needed now. Later, Plaid and Supabase replace fragile
                  manual entry.
                </p>
              </div>
              <article className="callout">
                <h3>Automatic sync stays the product direction</h3>
                <p>
                  The browser version keeps the same core principle: balances and transactions
                  should sync automatically, while the user edits only exceptions, bills, and
                  goals.
                </p>
              </article>
              <div className="field-grid">
                <Field
                  label="Monthly income"
                  value={state.profile.monthlyIncome}
                  onChange={(value) => updateProfile('monthlyIncome', value)}
                  error={showOnboardingErrors ? onboardingErrors.monthlyIncome : ''}
                />
                <Field
                  label="Current balance"
                  value={state.profile.currentBalance}
                  onChange={(value) => updateProfile('currentBalance', value)}
                  error={showOnboardingErrors ? onboardingErrors.currentBalance : ''}
                />
                <Field
                  label="Emergency buffer"
                  value={state.profile.buffer}
                  onChange={(value) => updateProfile('buffer', value)}
                  error={showOnboardingErrors ? onboardingErrors.buffer : ''}
                />
                <Field
                  label="Next paycheck date"
                  value={state.profile.nextPaycheck}
                  onChange={(value) => updateProfile('nextPaycheck', value)}
                  error={showOnboardingErrors ? onboardingErrors.nextPaycheck : ''}
                  type="date"
                />
              </div>
              <button className="primary" type="button" onClick={finishOnboarding}>
                Build my daily number
              </button>
            </section>
          ) : null}

          {state.profile.isOnboarded && activeTab === 'Home' ? (
            <section className="stack">
              <div className="spotlight">
                <p className="section-kicker">Step 2</p>
                <h2>{formatCurrency(summary.safeToSpend)}</h2>
                <p>
                  {summary.daysToPaycheck} days until your next paycheck on{' '}
                  {state.profile.nextPaycheck}
                </p>
              </div>

              <div className="metric-grid">
                <Metric
                  label="Reserved for bills"
                  value={formatCurrency(summary.reservedForBills)}
                />
                <Metric
                  label="Reserved for goals"
                  value={formatCurrency(summary.reservedForGoals)}
                />
                <Metric label="Weekly pace" value={formatCurrency(summary.weeklyBurn)} />
                <Metric
                  label="Current balance"
                  value={formatCurrency(toAmount(state.profile.currentBalance))}
                />
              </div>

              <div className="two-column">
                <section className="panel stack">
                  <div>
                    <p className="section-kicker">Step 3</p>
                    <h3>Log spending</h3>
                    <p className="muted">
                      Deduct today&apos;s spending and watch the daily number update instantly.
                    </p>
                  </div>
                  <Field label="Spent today" value={dailySpend} onChange={setDailySpend} placeholder="42" />
                  <button className="secondary" type="button" onClick={logSpend}>
                    Apply today&apos;s spending
                  </button>
                </section>

                <section className="panel stack">
                  <div>
                    <h3>Upcoming bills before payday</h3>
                    <p className="muted">
                      These are the commitments already consuming the safe-to-spend pool.
                    </p>
                  </div>
                  {upcomingBills.length ? (
                    upcomingBills.map((bill) => (
                      <Row
                        key={bill.id}
                        title={bill.name}
                        subtitle={`Due ${bill.dueDate}`}
                        value={formatCurrency(bill.amount)}
                      />
                    ))
                  ) : (
                    <Empty
                      title="No bills due before payday"
                      body="As recurring bills are added, this list becomes the main source of truth behind the daily number."
                    />
                  )}
                </section>
              </div>
            </section>
          ) : null}

          {state.profile.isOnboarded && activeTab === 'Planner' ? (
            <section className="stack">
              <div className="two-column">
                <section className="panel stack">
                  <div>
                    <p className="section-kicker">Step 4</p>
                    <h3>Add recurring bills</h3>
                    <p className="muted">
                      Manual setup stays lightweight while the sync pipeline matures.
                    </p>
                  </div>
                  <Field label="Bill name" value={billName} onChange={setBillName} placeholder="Car insurance" />
                  <Field label="Amount" value={billAmount} onChange={setBillAmount} placeholder="95" />
                  <Field label="Due date" value={billDueDate} onChange={setBillDueDate} type="date" />
                  <button className="secondary" type="button" onClick={addBill}>
                    Add bill
                  </button>
                </section>

                <section className="panel stack">
                  <div>
                    <p className="section-kicker">Step 5</p>
                    <h3>Add savings goals</h3>
                    <p className="muted">
                      Savings goals make the daily number honest instead of optimistic.
                    </p>
                  </div>
                  <Field label="Goal name" value={goalName} onChange={setGoalName} placeholder="Trip fund" />
                  <Field label="Monthly contribution" value={goalAmount} onChange={setGoalAmount} placeholder="120" />
                  <button className="secondary" type="button" onClick={addGoal}>
                    Add goal
                  </button>
                </section>
              </div>

              <div className="two-column">
                <section className="panel stack">
                  <h3>Bills</h3>
                  {state.bills.map((bill) => (
                    <Row
                      key={bill.id}
                      title={bill.name}
                      subtitle={`Due ${bill.dueDate}`}
                      value={formatCurrency(bill.amount)}
                    />
                  ))}
                </section>
                <section className="panel stack">
                  <h3>Goals</h3>
                  {state.goals.map((goal) => (
                    <Row
                      key={goal.id}
                      title={goal.name}
                      subtitle="Monthly contribution"
                      value={formatCurrency(goal.monthlyAmount)}
                    />
                  ))}
                </section>
              </div>
            </section>
          ) : null}

          {state.profile.isOnboarded && activeTab === 'Connect' ? (
            <section className="stack">
              <section className="panel stack">
                <div>
                  <h2>Connect accounts</h2>
                  <p className="muted">
                    This is the product-critical step. Real retention comes from automatic
                    balances, transactions, and recurring-bill detection, not manual daily entry.
                  </p>
                </div>
                <div className="connection-grid">
                  <div className="connection-card active-connection">
                    <p className="section-kicker">Plaid bank sync</p>
                    <h3>Web-first account linking</h3>
                    <p>
                      Launch Plaid Link in the browser, exchange the public token on the existing
                      backend, and pull linked accounts back from Supabase.
                    </p>
                    <button
                      className="primary"
                      type="button"
                      onClick={() => void handleConnectPlaid()}
                      disabled={linking}
                    >
                      {linking ? 'Connecting...' : 'Connect bank accounts'}
                    </button>
                  </div>
                  <div className="connection-card muted-card">
                    <p className="section-kicker">FinanceKit roadmap</p>
                    <h3>Keep native-only work parked</h3>
                    <p>
                      Wallet-linked financial data still depends on Apple platform constraints.
                      Focus the browser product on Plaid first.
                    </p>
                  </div>
                </div>
              </section>

              <div className="two-column">
                <section className="panel stack">
                  <h3>Synced accounts</h3>
                  {state.syncedAccounts.length ? (
                    state.syncedAccounts.map((account: SyncedAccount) => (
                      <Row
                        key={account.id}
                        title={account.accountName}
                        subtitle={`${account.institutionName}${account.mask ? ` • ${account.mask}` : ''}`}
                        value={`${account.type} • ${formatCurrency(account.balance)}`}
                      />
                    ))
                  ) : (
                    <Empty
                      title="No synced accounts yet"
                      body="Connect a bank, then this list will become the live source for balances and later transaction-driven bill detection."
                    />
                  )}
                </section>

                <section className="panel stack">
                  <h3>Environment readiness</h3>
                  <StatusRow label="API base URL" value={integrationConfig.apiBaseUrl ? 'set' : 'missing'} />
                  <StatusRow label="Supabase URL" value={integrationConfig.supabaseUrl ? 'set' : 'missing'} />
                  <StatusRow label="Supabase anon key" value={integrationConfig.supabaseAnonKey ? 'set' : 'missing'} />
                  <StatusRow label="Plaid env" value={integrationConfig.plaidPublicEnv ? 'set' : 'missing'} />
                </section>
              </div>
            </section>
          ) : null}

          {state.profile.isOnboarded && activeTab === 'Settings' ? (
            <section className="two-column">
              <section className="panel stack">
                <div>
                  <p className="section-kicker">Step 6</p>
                  <h3>Adjust assumptions</h3>
                  <p className="formula">
                    Safe to spend = (current balance - bills due before paycheck - goal reserve -
                    buffer) / days until paycheck
                  </p>
                </div>
                <Field
                  label="Monthly income"
                  value={state.profile.monthlyIncome}
                  onChange={(value) => updateProfile('monthlyIncome', value)}
                  error={settingsErrors.monthlyIncome}
                />
                <Field
                  label="Current balance"
                  value={state.profile.currentBalance}
                  onChange={(value) => updateProfile('currentBalance', value)}
                  error={settingsErrors.currentBalance}
                />
                <Field
                  label="Emergency buffer"
                  value={state.profile.buffer}
                  onChange={(value) => updateProfile('buffer', value)}
                  error={settingsErrors.buffer}
                />
                <Field
                  label="Next paycheck date"
                  value={state.profile.nextPaycheck}
                  onChange={(value) => updateProfile('nextPaycheck', value)}
                  error={settingsErrors.nextPaycheck}
                  type="date"
                />
                <StatusRow
                  label="Reserved for bills before payday"
                  value={formatCurrency(summary.reservedForBills)}
                />
                <StatusRow
                  label="Reserved for savings goals"
                  value={formatCurrency(summary.reservedForGoals)}
                />
                <StatusRow
                  label="Current daily number"
                  value={formatCurrency(summary.safeToSpend)}
                />
              </section>

              <section className="panel stack">
                <h3>Auto-sync roadmap</h3>
                <StatusRow label="1" value="Connect bank accounts for balances and transactions" />
                <StatusRow label="2" value="Detect recurring bills automatically" />
                <StatusRow label="3" value="Let the user edit only exceptions and goals" />
                <StatusRow
                  label="4"
                  value="Add Wallet-linked data only if platform economics make sense"
                />
              </section>
            </section>
          ) : null}
        </section>
      </main>
    </div>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  type?: 'text' | 'date';
};

function Field({ label, value, onChange, placeholder, error, type = 'text' }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <small>{error}</small> : null}
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Row({ title, subtitle, value }: { title: string; subtitle: string; value: string }) {
  return (
    <article className="list-row">
      <div>
        <strong>{title}</strong>
        <p>{subtitle}</p>
      </div>
      <span>{value}</span>
    </article>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <article className="empty-card">
      <strong>{title}</strong>
      <p>{body}</p>
    </article>
  );
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="status-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
