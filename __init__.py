"""Hermes Slots has no agent-side behaviour.

The slot machine is desktop/plugin.js (Hermes Desktop plugin SDK). This module exists so the plugin
loader and the validator can confirm that the package registers nothing: no tools, hooks,
middleware, commands or providers.
"""

__version__ = "0.1.0"


def register(ctx):  # noqa: ARG001 - nothing to register
    return None
