# Is this Go code safe with input a stranger controls?

Limit size first, decode into a narrow type that lists only what the caller may set, then validate. The standard decoders are lenient unless told otherwise.

```go
func decode(w http.ResponseWriter, r *http.Request, dst any) error {
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	d.DisallowUnknownFields()
	if err := d.Decode(dst); err != nil {
		return err
	}
	if err := d.Decode(new(struct{})); err != io.EOF {
		return errors.New("body must hold one JSON value")
	}
	return nil
}
```

## What `encoding/json` still allows

- Keys match fields case-insensitively, and a later duplicate replaces or merges into an earlier one. A gateway reading `role` exactly can disagree with a service that also accepts `Role`. `encoding/json/v2` (standard from Go 1.27) matches case and rejects duplicates by default; prefer it for new endpoints that need this.
- `Decode` reads one value and leaves the rest, hence the second call.
- Numbers decoded into `any` become `float64`, rounding integers above 2^53, so an ID can become its neighbor. Use typed fields or `UseNumber`.
- Use pointer fields where a partial update must tell absent from zero.

Never decode into the stored model, or a caller sets `IsAdmin`. In existing endpoints, rejecting unknown keys can break clients that send extras: log them first, then enforce.

Validate separately from decoding and return errors per field. Map user-chosen sort and filter columns through an allowlist; a column name cannot be a query parameter, so never splice the text.

## Output

Return a response type listing what the reader may see, or mark secrets `json:"-"`. Embedded and promoted fields serialize too, so test the emitted keys. A nil slice encodes as `null`; give clients `[]` where they distinguish.

## Files, commands, templates

- `filepath.Join` cleans and does not confine. `filepath.IsLocal` rejects escaping names lexically and ignores symbolic links. Open through `os.Root` (Go 1.24) so traversal and escaping links fail; on `GOOS=js` its link checks can race.
- `os/exec` runs no shell unless you start one, but Windows runs `.bat` and `.cmd` files through `cmd.exe`, so pass those no user values. A value starting with a dash is still read as an option; put `--` before it where the program supports that.
- `html/template` escapes by context. `text/template` does not escape, and converting user text to `template.HTML` switches escaping off.

## Secrets

Tokens come from `crypto/rand`, such as `rand.Text()` (Go 1.24), not `math/rand`. Store a hash and an expiry. Compare with `subtle.ConstantTimeCompare` or `hmac.Equal`.

## Outbound and identity

On redirect the default client keeps `Authorization` and `Cookie` headers you set while the host stays in the original domain or its subdomains, so a changed port or scheme still receives them. Set `CheckRedirect` to enforce your own origin rule, and give the client a timeout; a user-chosen address also needs a check on where it resolves. `InsecureSkipVerify` removes certificate checking. Set server timeouts.

Keep the caller's identity in the request context or parameters, never a package variable. A data race on a permission map is a security bug, so run tests with `-race`. `govulncheck` shows which known vulnerabilities your code reaches.

## Fetching a URL a user gave you

The address can point at your own network, directly, through a name or after a redirect. Check at the moment of connecting, which covers all three:

```go
func publicOnly(_, address string, _ syscall.RawConn) error {
	ap, err := netip.ParseAddrPort(address)
	if err != nil {
		return err
	}
	ip := ap.Addr().Unmap()
	if !ip.IsGlobalUnicast() || ip.IsPrivate() {
		return fmt.Errorf("address %s is not public", ip)
	}
	return nil
}

t := http.DefaultTransport.(*http.Transport).Clone()
t.Proxy = nil // a proxy would do the dialling instead
t.DialContext = (&net.Dialer{Timeout: 5 * time.Second, Control: publicOnly}).DialContext
client := &http.Client{Transport: t, Timeout: 10 * time.Second}
```

Add the other internal ranges you use, such as `100.64.0.0/10`. Allow only `http` and `https`, limit what you read, and make the check a parameter so that a test can reach its local server.

**Verify.** Table tests post a differently cased privileged key, a duplicated key, trailing data, an oversized body, an unknown field, an ID above 2^53 and a `../` path, and each is refused or preserved exactly. Fuzz the parsers.
