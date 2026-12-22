"""The browser-backed client is not shipped with this distribution."""


def is_bird_installed():
    return False


def get_bird_status():
    return dict(installed=False, authenticated=False, username=None, can_install=False)


def classify_run_failure(detail):
    return "unconfigured"
