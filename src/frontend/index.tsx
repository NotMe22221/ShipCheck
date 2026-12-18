import React, { useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  DynamicTable,
  EmptyState,
  Heading,
  Inline,
  Label,
  Link,
  LoadingButton,
  Lozenge,
  SectionMessage,
  SectionMessageAction,
  Stack,
  Text,
  TextArea,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import type { CheckReport, ClaimLabel, ClassifiedLine, LinkedIssueView } from '../shared/types';
import { summarize } from '../core/verdict';

// A format hint only: the app ships with no prefilled claims or issue keys.
const PLACEHOLDER = 'One claim per line, Jira keys in [brackets]';

const LABEL_APPEARANCE: Record<ClaimLabel, 'success' | 'moved' | 'removed'> = {
  'linked work complete': 'success',
  'open work': 'moved',
  'needs review': 'removed',
};

const LABEL_MEANING: Record<ClaimLabel, string> = {
  'linked work complete': 'Every linked issue is in a Done status.',
  'open work': 'At least one linked issue is not done yet.',
  'needs review': 'No key, or an issue you cannot see or that did not load.',
};

const LABELS: ClaimLabel[] = ['linked work complete', 'open work', 'needs review'];

function issueAppearance(issue: LinkedIssueView): 'success' | 'inprogress' | 'default' | 'removed' {
  if (issue.state !== 'found') return 'removed';
  if (issue.statusCategory === 'done') return 'success';
  if (issue.statusCategory === 'indeterminate') return 'inprogress';
  return 'default';
}

function shorten(text: string, max = 90): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

const Legend = () => (
  <Stack space="space.100">
    {LABELS.map((label) => (
      <Inline key={label} space="space.100" alignBlock="center">
        <Lozenge appearance={LABEL_APPEARANCE[label]}>{label}</Lozenge>
        <Text>{LABEL_MEANING[label]}</Text>
      </Inline>
    ))}
  </Stack>
);

const App = () => {
  const context = useProductContext();
  const siteUrl = context?.siteUrl ?? '';

  const [text, setText] = useState('');
  const [checkedText, setCheckedText] = useState<string | null>(null);
  const [report, setReport] = useState<CheckReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastInput, setLastInput] = useState('');

  const run = async (input: string) => {
    setLoading(true);
    setError(null);
    setLastInput(input);
    try {
      const response = await invoke<CheckReport>('checkReleaseNotes', { text: input });
      // invoke returns the resolver's value directly unless metadata was requested.
      const result: CheckReport = 'lines' in response ? response : (response as { body: CheckReport }).body;
      setReport(result);
      setCheckedText(input);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setError(`ShipCheck could not finish the check${detail}. Your text is still here; try again.`);
    } finally {
      setLoading(false);
    }
  };

  const issueHref = (key: string) => (siteUrl ? `${siteUrl}/browse/${key}` : `/browse/${key}`);

  const head = {
    cells: [
      { key: 'line', content: 'Line', width: 5 },
      { key: 'claim', content: 'Claim', width: 28 },
      { key: 'label', content: 'Result', width: 15 },
      { key: 'issues', content: 'Linked issues, live status', width: 25 },
      { key: 'reasons', content: 'Why', width: 27 },
    ],
  };

  const rows = (report?.lines ?? []).map((line: ClassifiedLine) => ({
    key: `line-${line.lineNumber}`,
    cells: [
      { key: 'line', content: String(line.lineNumber) },
      { key: 'claim', content: line.claim || line.raw },
      { key: 'label', content: <Lozenge appearance={LABEL_APPEARANCE[line.label]}>{line.label}</Lozenge> },
      {
        key: 'issues',
        content:
          line.issues.length === 0 ? (
            <Text>No Jira key</Text>
          ) : (
            <Stack space="space.100">
              {line.issues.map((issue) => (
                <Stack key={issue.key} space="space.025">
                  <Inline space="space.050" alignBlock="center">
                    <Link href={issueHref(issue.key)} openNewTab>
                      {issue.key}
                    </Link>
                    <Lozenge appearance={issueAppearance(issue)}>{issue.display}</Lozenge>
                  </Inline>
                  {issue.summary ? <Text>{shorten(issue.summary)}</Text> : null}
                </Stack>
              ))}
            </Stack>
          ),
      },
      {
        key: 'reasons',
        content: (
          <Stack space="space.050">
            {line.reasons.map((reason, i) => (
              <Text key={i}>{reason}</Text>
            ))}
          </Stack>
        ),
      },
    ],
  }));

  const stale = report !== null && checkedText !== null && checkedText !== text;
  const verdict = report ? summarize(report.counts) : null;

  return (
    <Stack space="space.200">
      <Stack space="space.050">
        <Heading as="h2">ShipCheck</Heading>
        <Text>Check release-note claims against live Jira status before you publish them.</Text>
        <Text>Read-only: it uses only the issues you can see and never changes Jira.</Text>
      </Stack>

      <Stack space="space.050">
        <Label labelFor="release-notes">Release notes</Label>
        <TextArea
          id="release-notes"
          name="release-notes"
          isRequired
          minimumRows={6}
          placeholder={PLACEHOLDER}
          value={text}
          onChange={(e) => setText((e.target as unknown as { value: string }).value)}
        />
      </Stack>

      <ButtonGroup>
        <LoadingButton
          appearance="primary"
          isLoading={loading}
          isDisabled={text.trim() === ''}
          onClick={() => run(text)}
        >
          Check claims
        </LoadingButton>
        <Button isDisabled={loading || checkedText === null} onClick={() => checkedText !== null && run(checkedText)}>
          Refresh statuses
        </Button>
      </ButtonGroup>

      {error && (
        <SectionMessage
          appearance="error"
          title="Check failed"
          actions={[
            <SectionMessageAction key="retry" onClick={() => run(lastInput)}>
              Try again
            </SectionMessageAction>,
          ]}
        >
          <Text>{error}</Text>
        </SectionMessage>
      )}

      {!report && !error && (
        <Stack space="space.200">
          <EmptyState
            header="No claims checked yet"
            description="Paste release notes above, one claim per line with Jira keys in brackets, then select Check claims."
          />
          <Heading as="h3">How each claim is labeled</Heading>
          <Legend />
        </Stack>
      )}

      {report && report.lines.length === 0 && (
        <EmptyState header="Nothing to check" description="The text had no non-empty lines. Paste at least one claim." />
      )}

      {report && report.lines.length > 0 && (
        <Stack space="space.200">
          {verdict && (
            <SectionMessage appearance={verdict.appearance} title={verdict.title}>
              <Text>{verdict.body}</Text>
            </SectionMessage>
          )}

          <Inline space="space.200" alignBlock="center">
            {LABELS.map((label) => (
              <Lozenge key={label} appearance={LABEL_APPEARANCE[label]}>{`${label}: ${report.counts[label]}`}</Lozenge>
            ))}
            <Text>{`Statuses checked ${new Date(report.checkedAt).toLocaleString()}`}</Text>
          </Inline>

          {stale && (
            <SectionMessage appearance="warning">
              <Text>The text changed since the last check. Select Check claims to check the new text.</Text>
            </SectionMessage>
          )}

          {report.notices.map((notice, i) => (
            <SectionMessage key={i} appearance="information">
              <Text>{notice}</Text>
            </SectionMessage>
          ))}

          <DynamicTable caption="Claims and their linked Jira issues" head={head} rows={rows} isLoading={loading} />

          <SectionMessage appearance="information" title="Done is not released">
            <Text>
              "Linked work complete" means every linked Jira issue is in a Done status. It does not confirm the change
              is deployed, released or available to customers.
            </Text>
          </SectionMessage>

          <Box>
            <Stack space="space.050">
              <Label labelFor="review-draft">Draft for human review</Label>
              <Text>Select all in the box and copy it into your review doc.</Text>
              <TextArea id="review-draft" name="review-draft" isReadOnly minimumRows={8} value={report.draft} />
            </Stack>
          </Box>
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
