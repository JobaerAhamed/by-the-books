# The service runs on a plain Linux host

Open this when the repository shows service unit files, a reverse proxy configuration or deploy scripts that copy a build to a server.

A compiled or packaged application run by the host's service manager behind a reverse proxy is a legitimate production setup. Do not propose a cluster to fix what a unit file can.

## Service

- Run it under the service manager as an unprivileged user, restarting on failure with a delay and a limit on restart bursts, and enabled at boot. A process started from a shell session dies with the session or the next reboot.
- Keep secrets in a file readable only by that user, outside the repository and the command line.
- Listen on localhost and let the proxy terminate TLS. Set proxy and application timeouts together, and trust forwarded client addresses only from the proxy.
- Send logs off the host, and cap local growth.

## Release

- Build once, copy a versioned artifact, then switch a link or path to it. Keep the previous one.
- Run migrations as an explicit release step that stops the release on failure. They must leave the previous build able to run, or the release is not reversible and needs saying so.
- On stop, finish requests in flight within the manager's stop timeout. A restart still refuses connections briefly unless a second instance or socket handover covers it.

## Limits to state

One host means its failure, reboot and patching are downtime. Say what that is in minutes and confirm that the owner accepts it. Keep backups off the host. Test restoring data and rebuilding the host from written steps or scripts, since a hand-tuned server cannot be recreated under pressure. Watch disk, certificate expiry and the age of the last backup from outside the host.

**Verify.** Reboot a test host and confirm the service returns unaided. Deploy a build that fails to start and return to the previous one with the documented command.
