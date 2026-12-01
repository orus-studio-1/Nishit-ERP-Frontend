'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, Inbox, Loader2, Mail, MailOpen, Paperclip, PenSquare, Plus, RefreshCw, Send, Trash2, X } from 'lucide-react';
import api from '@/lib/api';
import { showApiError } from '@/lib/apiError';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';

type MailAccount = { id: string; email: string };
type MailFolder = { path: string; name: string; specialUse: string | null };
type MailThread = { threadId: string; subject: string; from: { name: string; address: string }[]; date: string; snippet: string; messageCount: number; unread: boolean };
type MailMessage = { uid: number; subject: string; from: { name: string; address: string }[]; to: { name: string; address: string }[]; date: string; text: string; messageId: string };
type MailAttachment = { filename: string; contentType: string; contentBase64: string; size: number };

const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
const MAX_TOTAL_ATTACHMENT_BYTES = 6 * 1024 * 1024;
const toAttachment = (file: File) => new Promise<MailAttachment>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => {
    const result = String(reader.result || '');
    const contentBase64 = result.slice(result.indexOf(',') + 1);
    resolve({ filename: file.name, contentType: file.type || 'application/octet-stream', contentBase64, size: file.size });
  };
  reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
  reader.readAsDataURL(file);
});

const displayName = (addresses: { name: string; address: string }[]) => addresses.map(item => item.name ? `${item.name} <${item.address}>` : item.address).join(', ');
const friendlyDate = (date: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));

export default function MailsPage() {
  const [accounts, setAccounts] = useState<MailAccount[]>([]);
  const [accountId, setAccountId] = useState('');
  const [folders, setFolders] = useState<MailFolder[]>([]);
  const [folder, setFolder] = useState('INBOX');
  const [threads, setThreads] = useState<MailThread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState('');
  const [messages, setMessages] = useState<MailMessage[]>([]);
  const [reply, setReply] = useState('');
  const [composing, setComposing] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeText, setComposeText] = useState('');
  const [replyAttachments, setReplyAttachments] = useState<MailAttachment[]>([]);
  const [composeAttachments, setComposeAttachments] = useState<MailAttachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [mailboxLoading, setMailboxLoading] = useState(false);
  const [threadLoading, setThreadLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [sending, setSending] = useState(false);
  const activeAccount = useMemo(() => accounts.find(account => account.id === accountId), [accounts, accountId]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const response = await api.get('/mail/accounts');
        if (!mounted) return;
        const nextAccounts: MailAccount[] = response.data?.data || [];
        setAccounts(nextAccounts);
        setAccountId(nextAccounts[0]?.id || '');
        const params = new URLSearchParams(window.location.search);
        if (params.get('connected') === '1') toast.success(`Connected ${params.get('email') || 'Gmail account'}`);
        const oauthError = params.get('oauthError');
        if (oauthError === 'setup_required') toast.error('Server admin needs to configure Google OAuth for Gmail.');
        else if (oauthError === 'access_denied') toast.error('Google mailbox access was cancelled.');
        else if (oauthError) toast.error('Could not connect the Google mailbox. Please try again.');
        if (params.has('connected') || oauthError) window.history.replaceState({}, '', window.location.pathname);
      } catch (err) {
        if (mounted) showApiError(err, 'Could not load connected mailboxes');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const loadMailbox = useCallback(async (keepSelection = true) => {
    if (!accountId) return;
    setMailboxLoading(true);
    try {
      const [folderResponse, threadResponse] = await Promise.all([
        api.get(`/mail/accounts/${accountId}/folders`),
        api.get(`/mail/accounts/${accountId}/threads`, { params: { folder, limit: 40 } }),
      ]);
      const nextFolders: MailFolder[] = folderResponse.data?.data || [];
      const nextThreads: MailThread[] = threadResponse.data?.data || [];
      setFolders(nextFolders);
      setThreads(nextThreads);
      const stillAvailable = keepSelection && nextThreads.some(item => item.threadId === selectedThreadId);
      if (!stillAvailable) {
        setSelectedThreadId(nextThreads[0]?.threadId || '');
        if (!nextThreads.length) setMessages([]);
      }
    } catch (err) {
      showApiError(err, 'Could not read this Gmail folder');
    } finally {
      setMailboxLoading(false);
    }
  }, [accountId, folder, selectedThreadId]);

  useEffect(() => { if (accountId) loadMailbox(false); }, [accountId, folder]);

  const loadThread = useCallback(async () => {
    if (!accountId || !selectedThreadId) { setMessages([]); return; }
    setThreadLoading(true);
    try {
      const response = await api.get(`/mail/accounts/${accountId}/threads/${encodeURIComponent(selectedThreadId)}`, { params: { folder } });
      setMessages(response.data?.data || []);
      setThreads(current => current.map(item => item.threadId === selectedThreadId ? { ...item, unread: false } : item));
    } catch (err) {
      showApiError(err, 'Could not open this email conversation');
    } finally {
      setThreadLoading(false);
    }
  }, [accountId, folder, selectedThreadId]);

  useEffect(() => { loadThread(); }, [loadThread]);

  const connectGoogle = async () => {
    setConnecting(true);
    try {
      const response = await api.post('/mail/google/connect');
      window.location.assign(response.data?.data?.authorizationUrl);
    } catch (err) {
      showApiError(err, 'Could not start Google sign-in');
      setConnecting(false);
    }
  };

  const disconnect = async () => {
    if (!accountId) return;
    try {
      await api.delete(`/mail/accounts/${accountId}`);
      toast.success('Gmail account disconnected');
      setAccounts(current => current.filter(item => item.id !== accountId));
      setAccountId(accounts.find(item => item.id !== accountId)?.id || '');
      setThreads([]); setMessages([]); setSelectedThreadId('');
    } catch (err) { showApiError(err, 'Could not disconnect this mailbox'); }
  };

  const sendReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!reply.trim() || !accountId || !selectedThreadId || sending) return;
    setSending(true);
    try {
      await api.post(`/mail/accounts/${accountId}/threads/${encodeURIComponent(selectedThreadId)}/reply`, { folder, text: reply.trim(), attachments: replyAttachments.map(({ filename, contentType, contentBase64 }) => ({ filename, contentType, contentBase64 })) });
      setReply('');
      setReplyAttachments([]);
      toast.success('Reply sent');
      await loadMailbox(true);
      await loadThread();
    } catch (err) { showApiError(err, 'Could not send the reply'); }
    finally { setSending(false); }
  };

  const sendNewMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim() || !composeText.trim() || !accountId || sending) return;
    setSending(true);
    try {
      await api.post(`/mail/accounts/${accountId}/send`, { to: composeTo.trim(), subject: composeSubject.trim(), text: composeText.trim(), attachments: composeAttachments.map(({ filename, contentType, contentBase64 }) => ({ filename, contentType, contentBase64 })) });
      toast.success('Email sent');
      setComposeTo(''); setComposeSubject(''); setComposeText(''); setComposing(false);
      setComposeAttachments([]);
      await loadMailbox(true);
    } catch (err) { showApiError(err, 'Could not send this email'); }
    finally { setSending(false); }
  };

  const addAttachments = async (event: React.ChangeEvent<HTMLInputElement>, current: MailAttachment[], setFiles: (files: MailAttachment[]) => void) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (!selected.length) return;
    if (current.length + selected.length > 5) { toast.error('Attach up to 5 files'); return; }
    if (selected.some(file => file.size > MAX_ATTACHMENT_BYTES)) { toast.error('Each attachment must be 4 MB or smaller'); return; }
    if (current.reduce((total, file) => total + file.size, 0) + selected.reduce((total, file) => total + file.size, 0) > MAX_TOTAL_ATTACHMENT_BYTES) { toast.error('Attachments must total 6 MB or less'); return; }
    try { setFiles([...current, ...await Promise.all(selected.map(toAttachment))]); }
    catch (err) { toast.error(err instanceof Error ? err.message : 'Could not read attachments'); }
  };

  const attachmentControls = (files: MailAttachment[], setFiles: (files: MailAttachment[]) => void, onSelect: (event: React.ChangeEvent<HTMLInputElement>) => void) => (
    <div className="flex flex-wrap items-center gap-2">
      <label className="inline-flex h-9 cursor-pointer items-center rounded-md border border-[#d9d4cc] bg-white px-3 text-sm hover:bg-[#f8faf9]">
        <Paperclip className="mr-2 h-4 w-4" />Attach files<input type="file" multiple className="sr-only" onChange={onSelect} />
      </label>
      <span className="text-xs text-[#6b7280]">Up to 5 files, 4 MB each (6 MB total)</span>
      {files.map((file, index) => <span key={`${file.filename}-${index}`} className="inline-flex max-w-full items-center gap-1 rounded border border-[#e5e2dc] bg-white px-2 py-1 text-xs">
        <span className="max-w-48 truncate">{file.filename}</span><button type="button" aria-label={`Remove ${file.filename}`} onClick={() => setFiles(files.filter((_, fileIndex) => fileIndex !== index))} className="text-[#6b7280] hover:text-red-600"><X className="h-3.5 w-3.5" /></button>
      </span>)}
    </div>
  );

  if (loading) return <div className="flex min-h-64 items-center justify-center text-sm text-[#6b7280]"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading mailboxes…</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-xl font-semibold text-[#1f2937]">Mails</h1><p className="mt-1 text-sm text-[#6b7280]">Read Gmail conversations, send new emails, and reply from your connected account.</p></div>
        <div className="flex items-center gap-2">
          {activeAccount && <Button onClick={() => { setComposing(true); setSelectedThreadId(''); setMessages([]); }}><PenSquare className="mr-2 h-4 w-4" />Compose</Button>}
          {activeAccount && <Button variant="outline" onClick={disconnect}><Trash2 className="mr-2 h-4 w-4" />Disconnect</Button>}
          <Button variant={activeAccount ? 'outline' : 'default'} onClick={connectGoogle} disabled={connecting}><Plus className="mr-2 h-4 w-4" />{connecting ? 'Connecting…' : activeAccount ? 'Add another account' : 'Connect Google account'}</Button>
        </div>
      </div>

      {!accounts.length ? (
        <Card><CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
          <div className="mb-3 rounded-full bg-blue-50 p-4 text-blue-600"><Mail className="h-7 w-7" /></div>
          <h2 className="text-base font-semibold">Connect your Gmail</h2>
          <p className="mt-1 max-w-md text-sm text-[#6b7280]">Sign in with Google and grant mailbox access. Your credentials stay encrypted on the server.</p>
          <Button className="mt-4" onClick={connectGoogle} disabled={connecting}>{connecting ? 'Connecting…' : 'Continue with Google'}</Button>
        </CardContent></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#e5e2dc] bg-[#fbfaf8] p-3">
            <div className="relative min-w-56 flex-1 sm:flex-none">
              <select aria-label="Gmail account" className="h-9 w-full appearance-none rounded-md border border-[#d9d4cc] bg-white px-3 pr-9 text-sm" value={accountId} onChange={event => { setAccountId(event.target.value); setSelectedThreadId(''); setMessages([]); }}>
                {accounts.map(account => <option key={account.id} value={account.id}>{account.email}</option>)}
              </select><ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-[#6b7280]" />
            </div>
            <div className="relative min-w-44 flex-1 sm:flex-none">
              <select aria-label="Mail folder" className="h-9 w-full appearance-none rounded-md border border-[#d9d4cc] bg-white px-3 pr-9 text-sm" value={folder} onChange={event => { setFolder(event.target.value); setSelectedThreadId(''); setMessages([]); }}>
                {(folders.length ? folders : [{ path: 'INBOX', name: 'Inbox', specialUse: '\\Inbox' }]).map(item => <option key={item.path} value={item.path}>{item.name}</option>)}
              </select><ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-[#6b7280]" />
            </div>
            <Button variant="outline" size="sm" className="ml-auto" onClick={() => loadMailbox(true)} disabled={mailboxLoading}><RefreshCw className={`mr-2 h-4 w-4 ${mailboxLoading ? 'animate-spin' : ''}`} />Refresh</Button>
          </div>
          <div className="grid h-auto min-h-[560px] grid-cols-1 md:h-[min(70vh,800px)] md:grid-rows-[minmax(0,1fr)] md:grid-cols-[minmax(250px,360px)_1fr]">
            <section aria-label="Email conversations" className="max-h-[70vh] overflow-y-auto border-b border-[#e5e2dc] md:border-b-0 md:border-r">
              {!threads.length ? <div className="flex h-56 flex-col items-center justify-center px-5 text-center text-sm text-[#6b7280]"><Inbox className="mb-2 h-7 w-7 text-[#9aa3af]" />{mailboxLoading ? 'Loading conversations…' : 'No conversations in this folder.'}</div> : threads.map(thread => (
                <button key={thread.threadId} onClick={() => setSelectedThreadId(thread.threadId)} className={`block w-full border-b border-[#f0ede8] px-4 py-3 text-left transition-colors hover:bg-[#f8faf9] ${selectedThreadId === thread.threadId ? 'bg-[#eef6fd]' : ''}`}>
                  <div className="flex items-center justify-between gap-2"><span className={`truncate text-sm ${thread.unread ? 'font-semibold text-[#1f2937]' : 'font-medium text-[#4b5563]'}`}>{displayName(thread.from) || '(Unknown sender)'}</span><span className="shrink-0 text-[11px] text-[#7b8491]">{friendlyDate(thread.date)}</span></div>
                  <p className={`mt-1 truncate text-sm ${thread.unread ? 'font-semibold' : ''}`}>{thread.subject || '(No subject)'}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#6b7280]">{thread.snippet || 'No preview available'}</p>
                  <div className="mt-2 flex items-center gap-2">{thread.messageCount > 1 && <Badge variant="secondary">{thread.messageCount} messages</Badge>}{thread.unread && <Badge variant="info">Unread</Badge>}</div>
                </button>
              ))}
            </section>
            <section aria-label={composing ? 'Compose email' : 'Email conversation'} className="flex min-h-0 flex-col md:h-full">
              {composing ? <form onSubmit={sendNewMessage} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
                <div><h2 className="text-base font-semibold text-[#1f2937]">New email</h2><p className="mt-1 text-xs text-[#6b7280]">Sending from {activeAccount?.email}</p></div>
                <label className="space-y-1 text-sm font-medium text-[#374151]">To<input type="email" required maxLength={320} value={composeTo} onChange={event => setComposeTo(event.target.value)} placeholder="recipient@example.com" className="h-9 w-full rounded-md border border-[#d9d4cc] bg-white px-3 text-sm font-normal outline-none focus:border-[#2490ef]" /></label>
                <label className="space-y-1 text-sm font-medium text-[#374151]">Subject<input required maxLength={998} value={composeSubject} onChange={event => setComposeSubject(event.target.value)} placeholder="Subject" className="h-9 w-full rounded-md border border-[#d9d4cc] bg-white px-3 text-sm font-normal outline-none focus:border-[#2490ef]" /></label>
                <label htmlFor="mail-compose" className="text-sm font-medium text-[#374151]">Message</label>
                <Textarea id="mail-compose" required value={composeText} onChange={event => setComposeText(event.target.value)} placeholder="Write your email…" rows={12} maxLength={20000} className="flex-1" />
                {attachmentControls(composeAttachments, setComposeAttachments, event => addAttachments(event, composeAttachments, setComposeAttachments))}
                <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setComposing(false)}>Cancel</Button><Button type="submit" disabled={!composeTo.trim() || !composeSubject.trim() || !composeText.trim() || sending}><Send className="mr-2 h-4 w-4" />{sending ? 'Sending…' : 'Send email'}</Button></div>
              </form> : !selectedThreadId ? <div className="flex flex-1 flex-col items-center justify-center text-sm text-[#6b7280]"><MailOpen className="mb-2 h-8 w-8 text-[#9aa3af]" />Select a conversation to read it, or compose a new email.</div> : threadLoading ? <div className="flex flex-1 items-center justify-center text-sm text-[#6b7280]"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading conversation…</div> : <>
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
                  {messages.map(message => <article key={`${message.uid}-${message.messageId}`} className="rounded-md border border-[#e5e2dc] bg-white">
                    <div className="border-b border-[#f0ede8] px-4 py-3"><h2 className="font-semibold text-[#1f2937]">{message.subject || '(No subject)'}</h2><p className="mt-1 text-xs text-[#6b7280]">From: {displayName(message.from) || '(Unknown sender)'}</p><p className="mt-1 text-xs text-[#6b7280]">To: {displayName(message.to) || activeAccount?.email}</p><p className="mt-1 text-xs text-[#7b8491]">{friendlyDate(message.date)}</p></div>
                    <pre className="whitespace-pre-wrap break-words px-4 py-3 font-sans text-sm leading-6 text-[#374151]">{message.text || '(No plain text content)'}</pre>
                  </article>)}
                </div>
                <form onSubmit={sendReply} className="shrink-0 space-y-2 border-t border-[#e5e2dc] bg-[#fbfaf8] p-4 md:sticky md:bottom-0 md:z-10 md:shadow-[0_-8px_16px_rgba(15,23,42,0.06)]">
                  <label htmlFor="mail-reply" className="text-sm font-medium text-[#374151]">Reply in this conversation</label>
                  <Textarea id="mail-reply" value={reply} onChange={event => setReply(event.target.value)} placeholder="Write your reply…" rows={4} maxLength={20000} />
                  {attachmentControls(replyAttachments, setReplyAttachments, event => addAttachments(event, replyAttachments, setReplyAttachments))}
                  <div className="sticky bottom-0 flex justify-end bg-[#fbfaf8] pt-1"><Button type="submit" disabled={!reply.trim() || sending}><Send className="mr-2 h-4 w-4" />{sending ? 'Sending…' : 'Send reply'}</Button></div>
                </form>
              </>}
            </section>
          </div>
        </Card>
      )}
    </div>
  );
}
