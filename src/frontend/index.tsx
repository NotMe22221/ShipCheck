import React, { useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  DynamicTable,
  EmptyState,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Stack,
  Text,
  TextArea,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import type { CheckReport, ClaimLabel, ClassifiedLine, LinkedIssueView } from '../shared/types';

// A format hint only: the app ships with no prefilled claims or issue keys.
const PLACEHOLDER = 'One claim per line, Jira keys in [brackets]';

const LABEL_APPEARANCE: Record<ClaimLabel, 'success' | 'moved' | 'removed'> = {
  'linked work complete': 'success',
  'open work': 'moved',
  'needs review': 'removed',
};

function issueAppearance(issue: LinkedIssueView): 'success' | 'inprogress' | 'default' | 'removed' {
  if (issue.state !== 'found') return 'removed';
  if (issue.statusCategory === 'done') return 'success';
  if (issue.statusCategory === 'indeterminate') return 'inprogress';
  return 'default';
}

const App = () => {
  const context = useProductContext();
  const siteUrl = context?.siteUrl ?? '';

  const [text, setText] = useState('');
  const [checkedText, setCheckedText] = useState<string | null>(null);
  const [report, setReport] = useState<CheckReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (input: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await invoke<CheckReport>('checkReleaseNotes', { text: input });
      // invoke returns the resolver's value directly unless metadata was requested.
      const result: CheckReport =
        'lines' in response ? response : (response as { body: CheckReport }).body;
      setReport(result);
      setCheckedText(input);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ShipCheck could not reach Jira. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const issueHref = (key: string) => (siteUrl ? `${siteUrl}/browse/${key}` : `/browse/${key}`);

  const head = {
    cells: [
      { key: 'line', content: 'Line', width: 5 },
      { key: 'claim', content: 'Claim', width: 30 },
      { key: 'label', content: 'Result', width: 15 },
      { key: 'issues', content: 'Linked issues (current status)', width: 22 },
      { key: 'reasons', content: 'Why', width: 28 },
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
            <Text>None</Text>
          ) : (
            <Stack space="space.050">
              {line.issues.map((issue) => (
                <Inline key={issue.key} space="space.050" alignBlock="center">
                  <Link href={issueHref(issue.key)} openNewTab>
                    {issue.key}
                  </Link>
                  <Lozenge appearance={issueAppearance(issue)}>{issue.display}</Lozenge>
                </Inline>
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

  return (
    <Stack space="space.200">
      <Heading as="h2">ShipCheck</Heading>
      <Text>
        Paste release notes with one claim per line and Jira keys in brackets. ShipCheck reads the current status of
        each linked issue you can see. It never changes Jira.
      </Text>

      <TextArea
        name="release-notes"
        placeholder={PLACEHOLDER}
        value={text}
        onChange={(e) => setText((e.target as unknown as { value: string }).value)}
      />

      <ButtonGroup>
        <Button appearance="primary" isDisabled={loading || text.trim() === ''} onClick={() => run(text)}>
          Check claims
        </Button>
        <Button isDisabled={loading || checkedText === null} onClick={() => checkedText !== null && run(checkedText)}>
          Refresh statuses
        </Button>
      </ButtonGroup>

      {error && (
        <SectionMessage appearance="error" title="Check failed">
          <Text>{error}</Text>
        </SectionMessage>
      )}

      {!report && !error && (
        <EmptyState
          header="No claims checked yet"
          description="Paste your release notes above and select Check claims. Results use the live status of issues you can see in Jira."
        />
      )}

      {report && report.lines.length === 0 && (
        <EmptyState header="Nothing to check" description="The text had no non-empty lines. Paste at least one claim." />
      )}

      {report && report.lines.length > 0 && (
        <Stack space="space.200">
          <Inline space="space.200" alignBlock="center">
            <Lozenge appearance="success">{`linked work complete: ${report.counts['linked work complete']}`}</Lozenge>
            <Lozenge appearance="moved">{`open work: ${report.counts['open work']}`}</Lozenge>
            <Lozenge appearance="removed">{`needs review: ${report.counts['needs review']}`}</Lozenge>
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

          <SectionMessage appearance="warning" title="Done is not deployed">
            <Text>
              "Linked work complete" means every linked Jira issue is in a Done status. It does not confirm the change
              is deployed, released or available to customers. Confirm with the release owner before publishing.
            </Text>
          </SectionMessage>

          <DynamicTable caption="Claims" head={head} rows={rows} isLoading={loading} />

          <Box>
            <Heading as="h3">Draft for human review</Heading>
            <Text>Select all in the box below and copy it into your review doc.</Text>
            <TextArea name="draft" isReadOnly value={report.draft} />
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
