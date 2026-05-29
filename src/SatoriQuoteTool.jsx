import { useState, useMemo } from "react";

const SATORI_LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjA3IiBoZWlnaHQ9Ijc1IiB2aWV3Qm94PSIwIDAgMjA3IDc1IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNNDQuODU5IDIwLjA3NkwzOS4zMzc3IDE0LjUzNzlMMzAuMzY1NyAyMy41Mzc0TDI0Ljg0NDUgMTcuOTk5MkwxOS4zMjMyIDIzLjUzNzRMMzAuMzY1NyAzNC42MTM3TDQ0Ljg1OSAyMC4wNzZaIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMV8xMDU0NCkiPjwvcGF0aD4KPHBhdGggZD0iTTExLjA0MjUgNDAuMTUxNUwxNi41NjM3IDQ1LjY4OTdMMTEuMDQyNSA1MS4yMjc4TDIzLjQ2NTMgNjMuNjg4N0wzNy45NTg1IDQ5LjE1MUw0My40Nzk4IDU0LjY4OTJMMjMuNDY1MyA3NC43NjVMMCA1MS4yMjc4TDExLjA0MjUgNDAuMTUxNVoiIGZpbGw9InVybCgjcGFpbnQxX2xpbmVhcl8xXzEwNTQ0KSI+PC9wYXRoPgo8cGF0aCBkPSJNMS4zNzk0NCAyMy41MzcyTDIzLjQ2NDQgNDUuNjg5OEwxNy45NDMyIDUxLjIyNzlMMjMuNDY0NCA1Ni43NjYxTDM0LjUwNjkgNDUuNjg5OEwxMi40MjE5IDIzLjUzNzJMMjQuODQ0NyAxMS4wNzYzTDMwLjM2NiAxNi42MTQ1TDM1Ljg4NzIgMTEuMDc2M0wyNC44NDQ3IDBMMS4zNzk0NCAyMy41MzcyWiIgZmlsbD0idXJsKCNwYWludDJfbGluZWFyXzFfMTA1NDQpIj48L3BhdGg+CjxwYXRoIGQ9Ik0yMDYuNTU3IDE5LjI3OTVMMjAwLjA5OSAxMi44MzQ3TDE5My42NDEgMTkuMjc5NUwyMDAuMDk5IDI1LjcyNDNMMjA2LjU1NyAxOS4yNzk1WiIgZmlsbD0iIzBiMjQ0NyI+PC9wYXRoPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTczLjE0OTYgNjAuMjM2MkM3NS43NjMgNjEuMzY1NiA3OC42OTUyIDYxLjkzMDQgODEuOTQ2NSA2MS45MzA0Qzg0LjIzMDYgNjEuOTMwNCA4Ni40MTE4IDYxLjY0MjkgODguNDkwMSA2MS4wNjc5QzkwLjU4OSA2MC40OTI5IDkyLjQ1MTIgNTkuNjMwNCA5NC4wNzY4IDU4LjQ4MDRDOTUuNTkzNCA1Ny40MDc2IDk2LjgxNDQgNTYuMDg0NSA5Ny43Mzk5IDU0LjUxMTNDOTcuOTUwOSA1NS4zNDkzIDk4LjI2NzUgNTYuMTQ4NiA5OC42ODk5IDU2LjkwOTRDOTkuNTU0MSA1OC40MjkgMTAwLjgyIDU5LjY1MDkgMTAyLjQ4NiA2MC41NzVDMTA0LjE1MyA2MS40Nzg2IDEwNi4xOSA2MS45MzA0IDEwOC41OTggNjEuOTMwNEMxMTEuNjAyIDYxLjkzMDQgMTE0LjEwMiA2MS4zNzU5IDExNi4wOTggNjAuMjY3QzExNy42NSA1OS4zOTggMTE5LjA0OSA1OC4xNTIyIDEyMC4yOTYgNTYuNTI5NVY2MS4wMDYzSDEyNi44MDlWNDAuNTgzNUMxMjYuODA5IDM5LjE0NiAxMjYuNzQ3IDM3LjgyMTUgMTI2LjYyNCAzNi42MDk5QzEyNi42MjEgMzYuNTg1OCAxMjYuNjE5IDM2LjU2MTggMTI2LjYxNiAzNi41Mzc4SDEyNi42NEwxMjYuNTM5IDMzLjU2MDNIMTMwLjRWNDcuNDIxOUMxMzAuNCA0OS4zMTEyIDEzMC40MjEgNTEuMDA1NCAxMzAuNDYyIDUyLjUwNDVDMTMwLjUwMyA1NC4wMDM2IDEzMC45MDQgNTUuNDcxOSAxMzEuNjY1IDU2LjkwOTRDMTMyLjUzIDU4LjQ5MDcgMTMzLjc5NSA1OS42NTA5IDEzNS40NjIgNjAuMzkwMkMxMzcuMTI5IDYxLjEwOSAxMzkuMDEyIDYxLjQ4ODkgMTQxLjExIDYxLjUyOTlDMTQzLjIzIDYxLjU5MTUgMTQ1LjM5MSA2MS40MTcgMTQ3LjU5MiA2MS4wMDYzVjU1LjMzNzNDMTQ4LjgzNyA1Ny4xMDUzIDE1MC4zOTYgNTguNTUzNSAxNTIuMjcgNTkuNjgxN0MxNTQuNzYgNjEuMTgwOCAxNTcuNjcyIDYxLjkzMDQgMTYxLjAwNSA2MS45MzA0QzE2NC4zMzkgNjEuOTMwNCAxNjcuMjUgNjEuMTkxMSAxNjkuNzQgNTkuNzEyNUMxNzIuMjMgNTguMjEzNCAxNzQuMTY0IDU2LjE0OTYgMTc1LjU0MyA1My41MjFDMTc2Ljk0MiA1MC44NzE5IDE3Ny42NDIgNDcuODIyNCAxNzcuNjQyIDQ0LjM3MjRDMTc3LjY0MiA0MC45NDI5IDE3Ni45NTMgMzcuOTEzOSAxNzUuNTc0IDM1LjI4NTNDMTc0LjE5NSAzMi42MzYyIDE3Mi4yNjEgMzAuNTYyMSAxNjkuNzcxIDI5LjA2M0MxNjcuMjgxIDI3LjU2MzkgMTY0LjM1OSAyNi44MTQ0IDE2MS4wMDUgMjYuODE0NEMxNTcuNzMzIDI2LjgxNDQgMTU0Ljg1MiAyNy41NTM2IDE1Mi4zNjMgMjkuMDMyMkMxNTAuNDUxIDMwLjE2NzMgMTQ4Ljg2MSAzMS42NDEzIDE0Ny41OTIgMzMuNDU0MVYyNy43Mzg1SDEzNy44MDhWMTguNDk3NEgxMzAuNFYyNy43Mzg1SDEyNi4zNDRMMTI2LjM0MyAyNy43MjI1SDExOS4wNjZDMTE3LjE3MSAyNy4xMTcxIDExNS4wNSAyNi44MTQ0IDExMi43MDMgMjYuODE0NEMxMDguNzczIDI2LjgxNDQgMTA1LjY0NSAyNy42NjY2IDEwMy4zMiAyOS4zNzFDMTAxLjAxNSAzMS4wNzU1IDk5LjQ1MTIgMzMuMzM0NCA5OC42MjgxIDM2LjE0NzhMMTA1LjQxOSAzOC4yNzMzQzEwNS45NzQgMzYuNTY4OCAxMDYuOTUyIDM1LjM2NzUgMTA4LjM1MSAzNC42NjkzQzEwOS43NSAzMy45NzEgMTExLjIwMSAzMy42MjE5IDExMi43MDMgMzMuNjIxOUMxMTUuMTkzIDMzLjYyMTkgMTE2Ljk2MyAzNC4xNjYxIDExOC4wMTIgMzUuMjU0NUMxMTguODg2IDM2LjE2MDYgMTE5LjM4OSAzNy40ODY0IDExOS41MjEgMzkuMjMyQzExOC4xNzEgMzkuNDMzNCAxMTYuODU1IDM5LjYyNzIgMTE1LjU3NCAzOS44MTM0QzExMy40NzUgNDAuMTAwOSAxMTEuNTIgNDAuNDE5MiAxMDkuNzA5IDQwLjc2ODRDMTA3LjkxOSA0MS4xMTc1IDEwNi4zNTUgNDEuNTA3NiAxMDUuMDE3IDQxLjkzODlDMTAzLjI0OCA0Mi41MzQ0IDEwMS44MDcgNDMuMzA0NSAxMDAuNjk2IDQ0LjI0OTJDMTAwLjEyOCA0NC43MjEzIDk5LjYzNiA0NS4yNDE2IDk5LjIxODcgNDUuODEwMkM5OS4wMjczIDQ0LjU4OTggOTguNjcxNCA0My41MjUyIDk4LjE1MTIgNDIuNjE2NkM5Ny4zNDg2IDQxLjE3OTEgOTYuMzE5OCA0MC4wMTg4IDk1LjA2NDYgMzkuMTM1OEM5My44MDkzIDM4LjI1MjcgOTIuNTAyNyAzNy41NjQ4IDkxLjE0NDYgMzcuMDcxOUM4OS43ODY1IDM2LjU3OTEgODguNTYyMSAzNi4xODg5IDg3LjQ3MTUgMzUuOTAxNEw3OS41MDgxIDMzLjY4MzVDNzguNDk5OCAzMy40MTY2IDc3LjUwMTggMzMuMDg4IDc2LjUxNCAzMi42OTc4Qzc1LjU0NjkgMzIuMjg3MSA3NC43MzQxIDMxLjc0MjkgNzQuMDc1NiAzMS4wNjUyQzczLjQxNzEgMzAuMzY3IDczLjA4NzkgMjkuNDczNyA3My4wODc5IDI4LjM4NTNDNzMuMDg3OSAyNy4yMzUzIDczLjQ2ODYgMjYuMjI5MSA3NC4yMyAyNS4zNjY2Qzc1LjAxMTkgMjQuNTA0MSA3Ni4wMzA1IDIzLjg0NjkgNzcuMjg1NyAyMy4zOTUyQzc4LjU2MTUgMjIuOTIyOCA3OS45NDAyIDIyLjY5NjkgODEuNDIxNyAyMi43MTc1QzgyLjk0NDUgMjIuNzU4NiA4NC4zNzQ2IDIzLjA2NjYgODUuNzEyMSAyMy42NDE2Qzg3LjA3MDIgMjQuMjE2NiA4OC4yMTIzIDI1LjA1ODYgODkuMTM4MyAyNi4xNjc1QzkwLjA4NDggMjcuMjU1OSA5MC43MjI3IDI4LjU4MDQgOTEuMDUyIDMwLjE0MTFMOTkuMDQ2MyAyOC43NTVDOTguMzg3OCAyNi4wMjM3IDk3LjI1NiAyMy42OTI5IDk1LjY1MSAyMS43NjI2Qzk0LjA0NiAxOS44MzIyIDkyLjA1IDE4LjM2MzkgODkuNjYzIDE3LjM1NzdDODcuMjc2IDE2LjMzMDkgODQuNTU5OCAxNS44MDcyIDgxLjUxNDMgMTUuNzg2N0M3OC41MSAxNS43NjYyIDc1Ljc3MzMgMTYuMjM4NSA3My4zMDQgMTcuMjAzN0M3MC44NTUzIDE4LjE2ODggNjguOTAwNCAxOS42MjY5IDY3LjQzOTQgMjEuNTc3OEM2NS45OTkgMjMuNTA4MSA2NS4yNzg4IDI1LjkwMDUgNjUuMjc4OCAyOC43NTVDNjUuMjc4OCAzMC43MDU5IDY1LjU5NzcgMzIuMzQ4NyA2Ni4yMzU2IDMzLjY4MzVDNjYuODk0MSAzNC45OTc4IDY3LjcyNzUgMzYuMDg2MiA2OC43MzU4IDM2Ljk0ODdDNjkuNzY0NyAzNy43OTA3IDcwLjg0NSAzOC40NTgxIDcxLjk3NjcgMzguOTUwOUM3My4xMjkxIDM5LjQyMzMgNzQuMTk5MSAzOS44MDMyIDc1LjE4NjggNDAuMDkwN0w4Ni42NjkgNDMuNDc5MUM4Ny40OTIxIDQzLjcyNTUgODguMjEyMyA0NC4wMjMzIDg4LjgyOTYgNDQuMzcyNEM4OS40Njc1IDQ0LjcwMDkgODkuOTgxOSA0NS4wNzA2IDkwLjM3MjkgNDUuNDgxM0M5MC43ODQ1IDQ1Ljg5MiA5MS4wOTMxIDQ2LjM2NDMgOTEuMjk4OSA0Ni44OTgzQzkxLjUwNDcgNDcuNDExNiA5MS42MDc2IDQ3Ljk3NjQgOTEuNjA3NiA0OC41OTI1QzkxLjYwNzYgNDkuOTY4MyA5MS4xNjUxIDUxLjEyODYgOTAuMjgwMyA1Mi4wNzMzQzg5LjQxNjEgNTMuMDE3OSA4OC4yODQzIDUzLjczNjYgODYuODg1IDU0LjIyOTVDODUuNDg1OCA1NC43MjIzIDgzLjk5MzkgNTQuOTY4OCA4Mi40MDk1IDU0Ljk2ODhDNzkuNzM0NCA1NC45Njg4IDc3LjM2OCA1NC4yNSA3NS4zMTAzIDUyLjgxMjVDNzMuMjczMSA1MS4zNzUgNzEuOTI1MyA0OS4zNDIgNzEuMjY2OCA0Ni43MTM0TDYzLjU1MDMgNDcuODg0QzY0LjAwMyA1MC43Nzk1IDY1LjA2MjcgNTMuMjg0OSA2Ni43Mjk1IDU1LjRDNjguNDE2OCA1Ny40OTQ3IDcwLjU1NjkgNTkuMTA2NyA3My4xNDk2IDYwLjIzNjJaTTE0Ny41MTkgMzMuNTYwM0gxMzcuODA4VjQ2Ljk5MDdDMTM3LjgwOCA0OC4zMjU1IDEzNy44MTggNDkuNDk2IDEzNy44MzkgNTAuNTAyM0MxMzcuODggNTEuNTA4NSAxMzguMDk2IDUyLjMyOTkgMTM4LjQ4NyA1Mi45NjY2QzEzOS4yMjggNTQuMTk4NyAxNDAuNDExIDU0Ljg4NjYgMTQyLjAzNiA1NS4wMzA0QzE0My41NzMgNTUuMTY2MiAxNDUuMzExIDU1LjEwMDQgMTQ3LjI1MSA1NC44MzI4QzE0Ni45NzMgNTQuNDAyOSAxNDYuNzExIDUzLjk1NTQgMTQ2LjQ2NyA1My40OTAyQzE0NS4xMDkgNTAuODQxMSAxNDQuNDMgNDcuODAxOCAxNDQuNDMgNDQuMzcyNEMxNDQuNDMgNDAuODgxMyAxNDUuMTMgMzcuODIxNSAxNDYuNTI5IDM1LjE5MjlDMTQ2LjgzMyAzNC42MjE2IDE0Ny4xNjMgMzQuMDc3NCAxNDcuNTE5IDMzLjU2MDNaTTExNC40MDEgNTUuMTIyOEMxMTMuMjA3IDU1LjcxODMgMTExLjc2NyA1Ni4wMTYxIDExMC4wNzkgNTYuMDE2MUMxMDguOTA3IDU2LjAxNjEgMTA3LjkxOSA1NS44MzEzIDEwNy4xMTYgNTUuNDYxNkMxMDYuMzM0IDU1LjA5MiAxMDUuNzM4IDU0LjU5OTEgMTA1LjMyNiA1My45ODMxQzEwNC45MTUgNTMuMzQ2NSAxMDQuNzA5IDUyLjYxNzQgMTA0LjcwOSA1MS43OTZDMTA0LjcwOSA1MS4wNzczIDEwNC44NjMgNTAuNDUwOSAxMDUuMTcyIDQ5LjkxN0MxMDUuNTAxIDQ5LjM4MzEgMTA1Ljk2NCA0OC45MTA4IDEwNi41NjEgNDguNUMxMDcuMTU3IDQ4LjA4OTMgMTA3Ljg4OCA0Ny43MyAxMDguNzUyIDQ3LjQyMTlDMTA5LjYzNyA0Ny4xMzQ0IDExMC42NTYgNDYuODc3NyAxMTEuODA4IDQ2LjY1MThDMTEyLjk2IDQ2LjQwNTQgMTE0LjMzOSA0Ni4xNDg3IDExNS45NDQgNDUuODgxN0MxMTYuOTcxIDQ1LjcxMDkgMTE4LjEyOSA0NS41MjMzIDExOS40MTcgNDUuMzE4OEMxMTkuNDAyIDQ1Ljg4NDkgMTE5LjM3NiA0Ni41MzQ2IDExOS4zMzkgNDcuMjY3OUMxMTkuMjk4IDQ4LjQ3OTUgMTE5LjA4MiA0OS41NTc2IDExOC42OTEgNTAuNTAyM0MxMTguNDQ0IDUxLjI2MjEgMTE3Ljk2MSA1Mi4wNzMzIDExNy4yNCA1Mi45MzU4QzExNi41NDEgNTMuNzk4MiAxMTUuNTk0IDU0LjUyNzMgMTE0LjQwMSA1NS4xMjI4Wk0xNjcuNjEgNTIuMDExNkMxNjYuMTcgNTMuOTgzMSAxNjMuOTY4IDU0Ljk2ODggMTYxLjAwNSA1NC45Njg4QzE1OC4xNDUgNTQuOTY4OCAxNTUuOTc0IDU0LjAxMzkgMTU0LjQ5MiA1Mi4xMDQxQzE1My4wMzEgNTAuMTczNyAxNTIuMzAxIDQ3LjU5NjUgMTUyLjMwMSA0NC4zNzI0QzE1Mi4zMDEgNDIuMjc3NyAxNTIuNjEgNDAuNDM5OCAxNTMuMjI3IDM4Ljg1ODVDMTUzLjg0NCAzNy4yNTY3IDE1NC43OTEgMzYuMDE0MyAxNTYuMDY3IDM1LjEzMTNDMTU3LjM2MyAzNC4yMjc3IDE1OS4wMDkgMzMuNzc2IDE2MS4wMDUgMzMuNzc2QzE2My45MjcgMzMuNzc2IDE2Ni4xMTkgMzQuNzQxMSAxNjcuNTggMzYuNjcxNUMxNjkuMDQxIDM4LjU4MTMgMTY5Ljc3MSA0MS4xNDgzIDE2OS43NzEgNDQuMzcyNEMxNjkuNzcxIDQ3LjQ5MzggMTY5LjA1MSA1MC4wNDAyIDE2Ny42MSA1Mi4wMTE2WiIgZmlsbD0iIzBiMjQ0NyI+PC9wYXRoPgo8cGF0aCBkPSJNMTc3LjY1MiAyNy43Mzg1SDE4NC4yMjdWMzMuMDUyMkMxODQuNDc3IDMyLjYwNTQgMTg0Ljc1NSAzMi4xNzkyIDE4NS4wNiAzMS43NzM3QzE4NS43NiAzMC44NDk2IDE4Ni41OTMgMzAuMDg5OCAxODcuNTYgMjkuNDk0M0MxODguMzgzIDI4LjkzOTggMTg5LjI4OSAyOC41MDg1IDE5MC4yNzYgMjguMjAwNUMxOTEuMjg1IDI3Ljg3MTkgMTkyLjMxMyAyNy42NzY5IDE5My4zNjMgMjcuNjE1MkMxOTQuNDEyIDI3LjUzMzEgMTk1LjQzMSAyNy41NzQyIDE5Ni40MTkgMjcuNzM4NUgyMDMuNTc0VjYxLjAwNjNIMTk2LjEzNlYzNC41OTMyQzE5NS4yMTQgMzQuMzY2MSAxOTQuMTY3IDM0LjI5OSAxOTIuOTkyIDM0LjM5MkMxOTEuNzE3IDM0LjQ5NDcgMTkwLjU2NCAzNC44NTQxIDE4OS41MzUgMzUuNDcwMUMxODguNTA3IDM2LjAyNDYgMTg3LjY2MyAzNi43MzMxIDE4Ny4wMDQgMzcuNTk1NkMxODYuMzY3IDM4LjQ1ODEgMTg1Ljg5MyAzOS40NDM4IDE4NS41ODUgNDAuNTUyN0MxODUuMjc2IDQxLjY0MTEgMTg1LjEyMiA0Mi44MjE5IDE4NS4xMjIgNDQuMDk1MVY2MS4wMDYzSDE3Ny42NTJWMjcuNzM4NVoiIGZpbGw9IiMwYjI0NDciPjwvcGF0aD4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0icGFpbnQwX2xpbmVhcl8xXzEwNTQ0IiB4MT0iLTAuMzA1ODY4IiB5MT0iNzUuMjgiIHgyPSI0NS4xNzExIiB5Mj0iNzUuMjgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj4KPHN0b3Agc3RvcC1jb2xvcj0iIzQxMzZGMSI+PC9zdG9wPgo8c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM4NzQzRkYiPjwvc3RvcD4KPC9saW5lYXJHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDFfbGluZWFyXzFfMTA1NDQiIHgxPSItMC4zMDU4NjgiIHkxPSI3NS4yOCIgeDI9IjQ1LjE3MTEiIHkyPSI3NS4yOCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjNDEzNkYxIj48L3N0b3A+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzg3NDNGRiI+PC9zdG9wPgo8L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9InBhaW50Ml9saW5lYXJfMV8xMDU0NCIgeDE9Ii0wLjMwNTg2OCIgeTE9Ijc1LjI4IiB4Mj0iNDUuMTcxMSIgeTI9Ijc1LjI4IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiM0MTM2RjEiPjwvc3RvcD4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjODc0M0ZGIj48L3N0b3A+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+";

const SATORI_THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap');

/* Design framework · Satori / TestDynamics brand token layer */
.satori-quote-tool {
  --font-sans: "Geist", system-ui, -apple-system, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;

  --color-background-primary:   #ffffff;
  --color-background-secondary: #f3f0ea;
  --color-background-tertiary:  #faf9f5;
  --color-background-accent:    #6a48f5;
  --color-background-info:      rgba(106, 72, 245, 0.08);
  --color-background-success:   rgba(31, 138, 91, 0.10);

  --color-border-primary:   #6a48f5;
  --color-border-secondary: rgba(14, 10, 28, 0.18);
  --color-border-tertiary:  rgba(14, 10, 28, 0.10);
  --color-border-info:      rgba(106, 72, 245, 0.30);

  --color-text-primary:   #0e0a1c;
  --color-text-secondary: rgba(14, 10, 28, 0.56);
  --color-text-tertiary:  rgba(14, 10, 28, 0.38);
  --color-text-info:      #6a48f5;
  --color-text-on-accent: #ffffff;
  --color-text-success:   #1f8a5b;
  --color-text-warning:   #b4690e;
  --color-text-danger:    #c0344a;

  --border-radius-md: 8px;
  --border-radius-lg: 12px;
  --shadow-card: 0 1px 2px rgba(14, 10, 28, 0.04), 0 10px 30px -18px rgba(14, 10, 28, 0.14);
}
.satori-quote-tool *, .satori-quote-tool *::before, .satori-quote-tool *::after { box-sizing: border-box; }
.satori-quote-tool input:focus, .satori-quote-tool select:focus { border-color: var(--color-border-primary) !important; }
.satori-quote-tool ::-webkit-scrollbar { width: 11px; height: 11px; }
.satori-quote-tool ::-webkit-scrollbar-thumb { background: rgba(14,10,28,0.18); border-radius: 99px; border: 3px solid #faf9f5; }
.satori-quote-tool ::-webkit-scrollbar-thumb:hover { background: rgba(14,10,28,0.30); }
`;


// ── DATA ──────────────────────────────────────────────────────────────────────

const CREDIT_CURVE = [
  [100000,1.90],[200000,1.63],[300000,1.47],[400000,1.36],[500000,1.27],
  [600000,1.20],[700000,1.14],[800000,1.09],[900000,1.04],[1000000,1.00],
  [1100000,0.96],[1200000,0.93],[1300000,0.90],[1400000,0.87],[1500000,0.84],
  [1600000,0.82],[1700000,0.79],[1800000,0.77],[1900000,0.75],[2000000,0.73],
  [2100000,0.71],[2200000,0.69],[2300000,0.67],[2400000,0.66],[2500000,0.64],
  [2600000,0.63],[2700000,0.61],[2800000,0.60],[2900000,0.58],[3000000,0.57],
  [3100000,0.56],[3200000,0.55],[3300000,0.53],[3400000,0.52],[3500000,0.51],
  [3600000,0.50],
];
function getCrPrice(n) {
  if (!n || n <= 0) return 1.90;
  if (n >= 3600000) return 0.50;
  for (let i = 0; i < CREDIT_CURVE.length - 1; i++) {
    const [q1,p1] = CREDIT_CURVE[i], [q2,p2] = CREDIT_CURVE[i+1];
    if (n >= q1 && n < q2) return p1 + (p2-p1)*(n-q1)/(q2-q1);
  }
  return 0.50;
}

// baseAmt = credits × creditPrice = Reference ceiling = 1.26 × II.
// The ceiling is NOT a sold plan. Spreadsheet "% of Infinite Insights" table:
//   Reference = 1.26 × II (ceiling only)   II = 1.0   AA3 = 0.85   AA2 = 0.70   AA1/EE = 0.60
const PLANS = [
  { id:"II",  name:"Infinite Insights™",    desc:"Unlimited use cases",  maxUC:999, mult:1/1.26         },
  { id:"AA3", name:"Adaptive Access III",   desc:"Up to 8 use cases",    maxUC:8,   mult:0.85/1.26      },
  { id:"AA2", name:"Adaptive Access II",    desc:"Up to 5 use cases",    maxUC:5,   mult:0.70/1.26      },
  { id:"AA1", name:"Adaptive Access I",     desc:"Up to 2 use cases",    maxUC:2,   mult:0.60/1.26      },
  { id:"EE",  name:"Evaluation Experience", desc:"Eval — up to 2 UCs",   maxUC:2,   mult:0.60/1.26      },
];

const MOD_PCT = { XR:0.45, CT:0.12, MR:0.07, ULS:0.28, Mammo:0.05, Other:0.03, Any:0.02 };

const USE_CASES = [
  {id:"AB-001",dom:"Abdomen",label:"Prostate lesions segmentation & biopsy planning",  mod:"MR",    cls:"Segmentation",    cr:5},
  {id:"AB-002",dom:"Abdomen",label:"Liver lesions characterization",                   mod:"MR",    cls:"Characterization", cr:5},
  {id:"AB-003",dom:"Abdomen",label:"Liver lesions characterization (CT)",              mod:"CT",    cls:"Characterization", cr:5},
  {id:"AB-004",dom:"Abdomen",label:"Ovarian cancer segmentation",                      mod:"ULS",   cls:"Segmentation",    cr:5},
  {id:"AB-006",dom:"Abdomen",label:"GI tract analysis",                                mod:"MR",    cls:"Characterization", cr:5},
  {id:"BR-001",dom:"Breast", label:"Breast lesion detection & characterization",        mod:"Mammo", cls:"Characterization", cr:5},
  {id:"BR-002",dom:"Breast", label:"Breast lesion detection, char. & progression",     mod:"Mammo", cls:"Progression",      cr:7},
  {id:"BR-003",dom:"Breast", label:"Breast density analysis & prediction",             mod:"Mammo", cls:"Prediction",       cr:5},
  {id:"BR-004",dom:"Breast", label:"Breast lesion characterization & prediction (ULS)",mod:"ULS",   cls:"Prediction",       cr:5},
  {id:"BR-005",dom:"Breast", label:"Breast calcification detection & characterization",mod:"Mammo", cls:"Characterization", cr:5},
  {id:"CA-001",dom:"Cardio", label:"Coronary artery calcification (CAC) segmentation", mod:"CT",    cls:"Segmentation",    cr:5},
  {id:"CA-002",dom:"Cardio", label:"Pulmonary embolism (PE) identification (NCCT)",    mod:"CT",    cls:"Detection",        cr:1},
  {id:"CA-003",dom:"Cardio", label:"Aortic analysis & abnormality detection",          mod:"CT",    cls:"Measurement",      cr:5},
  {id:"CA-004",dom:"Cardio", label:"Cardiac measurement & segmentation (MR)",          mod:"MR",    cls:"Segmentation",    cr:5},
  {id:"CA-005",dom:"Cardio", label:"Cardiac measurement & segmentation (ULS)",         mod:"ULS",   cls:"Segmentation",    cr:5},
  {id:"CH-001",dom:"Chest",  label:"Lung lesion detection & characterization",         mod:"CT",    cls:"Characterization", cr:5},
  {id:"CH-002",dom:"Chest",  label:"Lung lesion detection, char. & progression",       mod:"CT",    cls:"Progression",      cr:7},
  {id:"CH-003",dom:"Chest",  label:"Chest pathologies detection",                      mod:"XR",    cls:"Detection",        cr:1},
  {id:"CH-004",dom:"Chest",  label:"Lung density / ILD / COPD / tissue analysis",     mod:"CT",    cls:"Measurement",      cr:5},
  {id:"CH-005",dom:"Chest",  label:"Tuberculosis (TB) detection",                     mod:"XR",    cls:"Detection",        cr:1},
  {id:"CH-008",dom:"Chest",  label:"Thyroid lesion detection & characterization",      mod:"ULS",   cls:"Characterization", cr:5},
  {id:"NE-001",dom:"Neuro",  label:"ICH / carotid aneurism detection",                 mod:"CT",    cls:"Detection",        cr:1},
  {id:"NE-002",dom:"Neuro",  label:"Brain LVO detection",                              mod:"CT",    cls:"Detection",        cr:1},
  {id:"NE-003",dom:"Neuro",  label:"Brain structure & abnormalities segmentation",    mod:"MR",    cls:"Segmentation",    cr:5},
  {id:"NE-004",dom:"Neuro",  label:"Brain perfusion analysis",                         mod:"MR",    cls:"Measurement",      cr:5},
  {id:"NE-005",dom:"Neuro",  label:"Brain lesion detection & characterization",        mod:"MR",    cls:"Characterization", cr:5},
  {id:"MS-001",dom:"MSK",    label:"Fracture detection",                               mod:"XR",    cls:"Detection",        cr:1},
  {id:"MS-002",dom:"MSK",    label:"Vertebral compression fracture detection",         mod:"CT",    cls:"Detection",        cr:1},
  {id:"MS-003",dom:"MSK",    label:"Cervical spine fracture detection",                mod:"CT",    cls:"Detection",        cr:1},
  {id:"MS-004",dom:"MSK",    label:"Bone mineral density analysis (DXA)",              mod:"Other", cls:"Measurement",      cr:5},
  {id:"MS-005",dom:"MSK",    label:"Bone mineral density analysis (CT)",               mod:"CT",    cls:"Measurement",      cr:5},
  {id:"MS-006",dom:"MSK",    label:"Rib & spine labeling / measurement",               mod:"XR",    cls:"Measurement",      cr:5},
  {id:"MS-007",dom:"MSK",    label:"Rib & spine analysis (MR)",                        mod:"MR",    cls:"Measurement",      cr:5},
  {id:"GE-001",dom:"General",label:"Additional AI models within license period",       mod:"Any",   cls:"Expansion",        cr:1},
  {id:"GE-002",dom:"General",label:"Precision drift (QC)",                             mod:"Any",   cls:"Validation",       cr:1},
];

const DOMAINS = ["All", ...new Set(USE_CASES.map(u => u.dom))];

const CLS_CLR = {
  Detection:"#1f8a5b", Segmentation:"#2a6fdb", Characterization:"#6a48f5",
  Measurement:"#b4690e", Progression:"#c0344a", Prediction:"#b83280",
  Expansion:"#6b6677", Validation:"#6b6677",
};

const $c = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
const $n = n => new Intl.NumberFormat("en-US",{maximumFractionDigits:0}).format(n);
const pv = s => parseFloat(String(s||"").replace(/,/g,"")) || 0;

// ── STYLES ────────────────────────────────────────────────────────────────────

const s = {
  wrap:{display:"flex",flexDirection:"column",height:"100vh",fontFamily:"var(--font-sans)",fontSize:13,background:"var(--color-background-tertiary)",color:"var(--color-text-primary)"},
  tabs:{display:"flex",borderBottom:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-primary)",padding:"0 12px",gap:2},
  tab:a=>({padding:"10px 14px",background:"none",border:"none",borderBottom:a?"2px solid var(--color-text-primary)":"2px solid transparent",cursor:"pointer",fontSize:12,fontWeight:a?500:400,color:a?"var(--color-text-primary)":"var(--color-text-secondary)",transition:"color 0.1s",whiteSpace:"nowrap"}),
  main:{flex:1,overflow:"auto",padding:"14px"},
  card:{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-lg)",padding:"16px",marginBottom:10,boxShadow:"var(--shadow-card)"},
  row:{display:"flex",gap:10,marginBottom:10},
  lbl:{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:3,display:"block",textTransform:"uppercase",letterSpacing:0.5},
  inp:{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:"var(--border-radius-md)",padding:"6px 9px",color:"var(--color-text-primary)",fontSize:13,width:"100%",outline:"none",boxSizing:"border-box"},
  tbl:{width:"100%",borderCollapse:"collapse"},
  th:{padding:"5px 10px",textAlign:"left",fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",borderBottom:"0.5px solid var(--color-border-tertiary)",textTransform:"uppercase",letterSpacing:0.5,whiteSpace:"nowrap"},
  thR:{padding:"5px 10px",textAlign:"right",fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",borderBottom:"0.5px solid var(--color-border-tertiary)",whiteSpace:"nowrap"},
  td:{padding:"6px 10px",borderBottom:"0.5px solid var(--color-border-tertiary)",color:"var(--color-text-primary)",verticalAlign:"middle"},
  tdR:{padding:"6px 10px",borderBottom:"0.5px solid var(--color-border-tertiary)",textAlign:"right",fontFamily:"var(--font-mono)",fontSize:12,color:"var(--color-text-primary)",verticalAlign:"middle"},
  tag:c=>({display:"inline-block",padding:"1px 5px",borderRadius:3,fontSize:10,fontWeight:500,background:c+"1a",color:c,border:`0.5px solid ${c}50`}),
  btn:{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:"var(--border-radius-md)",padding:"6px 13px",cursor:"pointer",fontSize:12,color:"var(--color-text-primary)",whiteSpace:"nowrap"},
  btnP:{background:"var(--color-background-accent)",border:"1px solid var(--color-background-accent)",borderRadius:"var(--border-radius-md)",padding:"7px 15px",cursor:"pointer",fontSize:12,color:"var(--color-text-on-accent)",fontWeight:600,letterSpacing:0.1,boxShadow:"0 1px 2px rgba(106,72,245,0.25)",whiteSpace:"nowrap"},
  bar:{borderTop:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-primary)",padding:"9px 14px",display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"},
  mLbl:{fontSize:10,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,fontWeight:500,display:"block",whiteSpace:"nowrap"},
  mVal:{fontSize:15,fontWeight:500,fontFamily:"var(--font-mono)",color:"var(--color-text-primary)",whiteSpace:"nowrap"},
  miniInp:{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:4,padding:"3px 7px",fontSize:12,fontFamily:"var(--font-mono)",textAlign:"right",outline:"none",color:"var(--color-text-primary)",width:90},
  planBtn:a=>({padding:"9px 12px",borderRadius:"var(--border-radius-md)",border:a?"1.5px solid var(--color-border-primary)":"0.5px solid var(--color-border-tertiary)",background:a?"var(--color-background-secondary)":"var(--color-background-primary)",cursor:"pointer",textAlign:"left",width:"100%",marginBottom:5,transition:"border 0.1s"}),
  sep:{width:1,height:28,background:"var(--color-border-tertiary)"},
  brand:{display:"flex",alignItems:"center",gap:14,padding:"11px 16px",background:"var(--color-background-primary)",borderBottom:"0.5px solid var(--color-border-tertiary)"},
  brandDiv:{width:1,height:18,background:"var(--color-border-secondary)"},
  brandTitle:{fontSize:13,fontWeight:600,letterSpacing:-0.01,color:"var(--color-text-primary)"},
};

// ── APP ───────────────────────────────────────────────────────────────────────

export default function QuoteTool() {
  const [tab, setTab] = useState(0);
  const [cName, setCName] = useState("");
  const [cVol, setCVol] = useState("");
  const [cGrowth, setCGrowth] = useState("3");
  const [modOv, setModOv] = useState({});
  const [sel, setSel] = useState({});
  const [srch, setSrch] = useState("");
  const [domF, setDomF] = useState("All");
  const [plan, setPlan] = useState("II");
  const [discs, setDiscs] = useState([
    {id:1,lbl:"Q1 2026 discount",rate:"15",on:true},
    {id:2,lbl:"First year discount",rate:"10",on:true},
  ]);
  const [dlbl, setDlbl] = useState("");
  const [drate, setDrate] = useState("");
  const [copied, setCopied] = useState(false);

  // ── Derived ───────────────────────────────────────────────────────────────
  const effVol = Math.round(pv(cVol) * (1 + pv(cGrowth)/100));

  const modVols = useMemo(() => {
    const r = {};
    for (const m in MOD_PCT)
      r[m] = modOv[m] !== undefined ? pv(modOv[m]) : Math.round(effVol * MOD_PCT[m]);
    return r;
  }, [effVol, modOv]);

  const ucRows = useMemo(() => Object.keys(sel).map(id => {
    const uc = USE_CASES.find(u => u.id === id);
    const auto = Math.round((modVols[uc.mod] || 0) * 0.81);
    const vol = sel[id].v !== "" ? pv(sel[id].v) : auto;
    return { ...uc, auto, vol, totCr: vol * uc.cr };
  }), [sel, modVols]);

  const totCr = ucRows.reduce((s,r) => s + r.totCr, 0);
  const crPr = getCrPrice(totCr);
  const nApps = Object.keys(sel).length;
  const curPlan = PLANS.find(p => p.id === plan);
  const planAmt = Math.round(totCr * crPr * curPlan.mult / 1000) * 1000;

  const pfee = effVol > 50000 ? 0 : 35000;
  const impl = effVol > 50000 ? 0 : 10000;
  const afee = nApps === 0 ? 0 : nApps * ((effVol/nApps) > 15000 ? 0 : 3000);
  const compTotal = pfee + impl + afee;

  const dLines = useMemo(() => discs.filter(d=>d.on).map(d => ({
    ...d, amt: Math.round(planAmt * pv(d.rate) / 100)
  })), [discs, planAmt]);

  const afterDisc = planAmt - dLines.reduce((s,d) => s + d.amt, 0);
  const grand = afterDisc + compTotal;

  const filtUCs = useMemo(() => USE_CASES.filter(u => {
    if (domF !== "All" && u.dom !== domF) return false;
    if (srch && !u.label.toLowerCase().includes(srch.toLowerCase()) && !u.id.toLowerCase().includes(srch.toLowerCase())) return false;
    return true;
  }), [domF, srch]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const toggle = id => setSel(p => {
    if (p[id]) { const n={...p}; delete n[id]; return n; }
    return {...p, [id]:{v:""}};
  });
  const setV = (id, v) => setSel(p => ({...p, [id]:{v}}));
  const addDisc = () => {
    if (!dlbl || !drate) return;
    setDiscs(p => [...p, {id:Date.now(),lbl:dlbl,rate:drate,on:true}]);
    setDlbl(""); setDrate("");
  };
  const copyQuote = () => {
    const txt = buildQuote();
    navigator.clipboard?.writeText(txt).then(() => { setCopied(true); setTimeout(()=>setCopied(false),2000); });
  };

  const buildQuote = () => [
    `Customer: ${cName || "—"}`,
    `Annual volume: ${$n(effVol)} studies`,
    "",
    "USE CASES",
    ...ucRows.map(r => `  ${r.id.padEnd(7)} ${r.label.padEnd(52)} ${$n(r.vol).padStart(8)} × ${r.cr} cr = ${$n(r.totCr).padStart(9)} credits`),
    "",
    `Total Satori Credits: ${$n(totCr)}`,
    `Credit price:         $${crPr.toFixed(4)}/credit`,
    "",
    "PRICING",
    `  ${curPlan.name.padEnd(28)} ${$c(planAmt)}`,
    ...dLines.map(d => `  ${(d.lbl+" ("+d.rate+"%)").padEnd(28)} -${$c(d.amt)}`),
    `  ${"After discounts".padEnd(28)} ${$c(afterDisc)}`,
    ...(compTotal > 0 ? [`  ${"Components".padEnd(28)} ${$c(compTotal)}`] : []),
    "",
    `  TOTAL (annual)${" ".repeat(14)} ${$c(grand)}`,
    "",
    "LINE ITEMS FOR QUOTE",
    "  CAT#     Input/Output Class        Use Case                                           Cr/study   Annual vol   Satori Credits",
    ...ucRows.map(r => `  ${r.id.padEnd(8)} ${(r.mod+" / "+r.cls).padEnd(26)} ${r.label.padEnd(50)} ${String(r.cr).padStart(4)}    ${$n(r.vol).padStart(9)}    ${$n(r.totCr).padStart(13)}`),
  ].join("\n");

  // ── Render ────────────────────────────────────────────────────────────────
  const TABS = ["1 · Customer", "2 · Modality", "3 · Use Cases", "4 · Quote"];

  return (
    <div className="satori-quote-tool" style={s.wrap}>
      <style>{SATORI_THEME_CSS}</style>

      {/* ── Brand bar ─────────────────────────────────── */}
      <div style={s.brand}>
        <img src={SATORI_LOGO} alt="Satori" style={{height:22,display:"block"}} />
        <span style={s.brandDiv} />
        <span style={s.brandTitle}>Quote Builder</span>
        <span style={{marginLeft:"auto",fontSize:11,fontFamily:"var(--font-mono)",color:"var(--color-text-tertiary)",letterSpacing:0.3}}>Amalgamated Intelligence™</span>
      </div>

      {/* ── Header tabs ─────────────────────────────────── */}
      <div style={s.tabs}>
        {TABS.map((t,i) => (
          <button key={i} style={s.tab(tab===i)} onClick={()=>setTab(i)}>{t}</button>
        ))}
        {cName && <span style={{marginLeft:"auto",alignSelf:"center",fontSize:12,color:"var(--color-text-secondary)"}}>{cName}</span>}
      </div>

      {/* ── Main ────────────────────────────────────────── */}
      <div style={s.main}>

        {/* TAB 0 — Customer ─────────────────────────────── */}
        {tab===0 && (
          <div>
            <div style={s.card}>
              <div style={s.row}>
                <div style={{flex:2}}>
                  <label style={s.lbl}>Customer name</label>
                  <input style={s.inp} value={cName} onChange={e=>setCName(e.target.value)} placeholder="e.g. NYP Medical Center" />
                </div>
                <div style={{flex:1}}>
                  <label style={s.lbl}>Site type</label>
                  <select style={s.inp}>
                    {["Hospital System","Imaging Group","Academic Medical Center"].map(o=><option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div style={s.row}>
                <div style={{flex:2}}>
                  <label style={s.lbl}>Annual study volume</label>
                  <input style={s.inp} value={cVol} onChange={e=>setCVol(e.target.value)} placeholder="e.g. 500000" />
                  <div style={{fontSize:11,color:"var(--color-text-secondary)",marginTop:3}}>Total imaging studies/year. ULS & Mammo may be counted additively.</div>
                </div>
                <div style={{flex:1}}>
                  <label style={s.lbl}>Growth rate (%/yr)</label>
                  <input style={s.inp} value={cGrowth} onChange={e=>setCGrowth(e.target.value)} placeholder="3" />
                </div>
              </div>
              {effVol > 0 && (
                <div style={{background:"var(--color-background-info)",border:"0.5px solid var(--color-border-info)",borderRadius:"var(--border-radius-md)",padding:"8px 12px",display:"flex",gap:8,alignItems:"baseline"}}>
                  <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>Effective volume (with {cGrowth}% growth):</span>
                  <span style={{fontSize:16,fontWeight:500,fontFamily:"var(--font-mono)",color:"var(--color-text-info)"}}>{$n(effVol)}</span>
                  <span style={{fontSize:11,color:"var(--color-text-secondary)"}}>studies/year</span>
                </div>
              )}
            </div>
            <div style={{textAlign:"right"}}>
              <button style={s.btnP} onClick={()=>setTab(1)}>Next: Modality →</button>
            </div>
          </div>
        )}

        {/* TAB 1 — Modality ─────────────────────────────── */}
        {tab===1 && (
          <div>
            <div style={s.card}>
              <p style={{margin:"0 0 10px",fontSize:12,color:"var(--color-text-secondary)"}}>Auto-calculated from total volume using US benchmark distribution. Enter override values as needed.</p>
              <table style={s.tbl}>
                <thead><tr>
                  <th style={s.th}>Modality</th>
                  <th style={s.thR}>Benchmark %</th>
                  <th style={s.thR}>Auto volume</th>
                  <th style={s.thR}>Override</th>
                  <th style={s.thR}>Effective volume</th>
                </tr></thead>
                <tbody>
                  {Object.entries(MOD_PCT).map(([m,pct]) => (
                    <tr key={m}>
                      <td style={{...s.td,fontWeight:500}}>{m}</td>
                      <td style={{...s.tdR,color:"var(--color-text-secondary)"}}>{Math.round(pct*100)}%</td>
                      <td style={{...s.tdR,color:"var(--color-text-secondary)"}}>{$n(Math.round(effVol*pct))}</td>
                      <td style={{...s.td,textAlign:"right"}}>
                        <input style={s.miniInp} placeholder="override" value={modOv[m]||""} onChange={e=>setModOv(p=>({...p,[m]:e.target.value}))} />
                      </td>
                      <td style={{...s.tdR,fontWeight:500,color:"var(--color-text-info)"}}>{$n(modVols[m])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{display:"flex",justifyContent:"space-between"}}>
              <button style={s.btn} onClick={()=>setTab(0)}>← Back</button>
              <button style={s.btnP} onClick={()=>setTab(2)}>Next: Use Cases →</button>
            </div>
          </div>
        )}

        {/* TAB 2 — Use Cases ─────────────────────────────── */}
        {tab===2 && (
          <div>
            <div style={{display:"flex",gap:8,marginBottom:8,flexWrap:"wrap",alignItems:"center"}}>
              <input style={{...s.inp,maxWidth:200,marginBottom:0}} placeholder="Search…" value={srch} onChange={e=>setSrch(e.target.value)} />
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {DOMAINS.map(d => (
                  <button key={d} style={{...s.btn,padding:"4px 9px",fontSize:11,fontWeight:domF===d?500:400,background:domF===d?"var(--color-background-secondary)":"transparent",border:domF===d?"0.5px solid var(--color-border-primary)":"0.5px solid var(--color-border-tertiary)"}} onClick={()=>setDomF(d)}>{d}</button>
                ))}
              </div>
              <span style={{marginLeft:"auto",fontSize:12,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{nApps} selected · {$n(totCr)} credits</span>
            </div>
            <div style={{...s.card,padding:0,overflow:"hidden"}}>
              <div style={{overflowX:"auto"}}>
                <table style={s.tbl}>
                  <thead><tr>
                    <th style={{...s.th,width:28,paddingRight:0}} />
                    <th style={s.th}>CAT#</th>
                    <th style={s.th}>Use case</th>
                    <th style={s.th}>Mod</th>
                    <th style={s.th}>Output</th>
                    <th style={s.thR}>Cr</th>
                    <th style={s.thR}>Auto vol</th>
                    <th style={s.thR}>Override vol</th>
                    <th style={s.thR}>Total credits</th>
                  </tr></thead>
                  <tbody>
                    {filtUCs.map(uc => {
                      const isSel = !!sel[uc.id];
                      const row = ucRows.find(r=>r.id===uc.id);
                      const auto = Math.round((modVols[uc.mod]||0)*0.81);
                      return (
                        <tr key={uc.id}
                          style={{background:isSel?"var(--color-background-info)":"transparent",cursor:"pointer"}}
                          onClick={()=>toggle(uc.id)}
                          onMouseEnter={e=>{if(!isSel)e.currentTarget.style.background="var(--color-background-secondary)"}}
                          onMouseLeave={e=>{if(!isSel)e.currentTarget.style.background="transparent"}}
                        >
                          <td style={{...s.td,paddingRight:0}}>
                            <input type="checkbox" checked={isSel} readOnly style={{cursor:"pointer",accentColor:"var(--color-text-info)"}} />
                          </td>
                          <td style={{...s.td,fontFamily:"var(--font-mono)",fontSize:11,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{uc.id}</td>
                          <td style={{...s.td,fontSize:12,maxWidth:220}}>{uc.label}</td>
                          <td style={s.td}><span style={s.tag("#64748b")}>{uc.mod}</span></td>
                          <td style={s.td}><span style={s.tag(CLS_CLR[uc.cls]||"#64748b")}>{uc.cls}</span></td>
                          <td style={{...s.tdR,fontWeight:500}}>{uc.cr}</td>
                          <td style={{...s.tdR,color:"var(--color-text-secondary)"}}>{isSel ? $n(auto) : "—"}</td>
                          <td style={{...s.td,textAlign:"right"}} onClick={e=>e.stopPropagation()}>
                            {isSel && <input style={s.miniInp} placeholder={$n(auto)} value={sel[uc.id]?.v||""} onChange={e=>setV(uc.id,e.target.value)} />}
                          </td>
                          <td style={{...s.tdR,fontWeight:500,color:"var(--color-text-info)"}}>
                            {isSel ? $n(row?.totCr||0) : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:8}}>
              <button style={s.btn} onClick={()=>setTab(1)}>← Back</button>
              <button style={s.btnP} onClick={()=>setTab(3)}>Next: Quote →</button>
            </div>
          </div>
        )}

        {/* TAB 3 — Quote ──────────────────────────────────── */}
        {tab===3 && (
          <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1fr)",gap:10}}>

            {/* Plan selector */}
            <div style={s.card}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>Plan tier</div>
              {PLANS.map(p => {
                const amt = Math.round(totCr * crPr * p.mult);
                const over = nApps > p.maxUC && p.maxUC < 999;
                return (
                  <button key={p.id} style={s.planBtn(plan===p.id)} onClick={()=>setPlan(p.id)}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div>
                        <div style={{fontSize:12,fontWeight:plan===p.id?500:400,color:"var(--color-text-primary)",whiteSpace:"nowrap",marginBottom:2}}>{p.name}</div>
                        <div style={{fontSize:11,color:"var(--color-text-secondary)"}}>
                          {p.desc}
                          {over && <span style={{color:"var(--color-text-danger)",marginLeft:6}}>⚠ {nApps} selected</span>}
                        </div>
                      </div>
                      <span style={{fontFamily:"var(--font-mono)",fontWeight:plan===p.id?500:400,fontSize:13,color:plan===p.id?"var(--color-text-primary)":"var(--color-text-secondary)",whiteSpace:"nowrap",marginLeft:8}}>
                        {totCr>0 ? $c(amt) : "—"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Discounts */}
            <div style={s.card}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>Discounts</div>
              {discs.map(d => {
                const amt = Math.round(planAmt * pv(d.rate) / 100);
                return (
                  <div key={d.id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:5,padding:"6px 8px",background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-md)"}}>
                    <input type="checkbox" checked={d.on} onChange={()=>setDiscs(p=>p.map(x=>x.id===d.id?{...x,on:!x.on}:x))} style={{accentColor:"var(--color-text-info)"}} />
                    <span style={{flex:1,fontSize:12,color:d.on?"var(--color-text-primary)":"var(--color-text-secondary)"}}>{d.lbl}</span>
                    <input style={{...s.miniInp,width:40}} value={d.rate} onChange={e=>setDiscs(p=>p.map(x=>x.id===d.id?{...x,rate:e.target.value}:x))} />
                    <span style={{fontSize:11,color:"var(--color-text-secondary)"}}>%</span>
                    <span style={{fontFamily:"var(--font-mono)",fontSize:11,color:"var(--color-text-danger)",width:62,textAlign:"right",whiteSpace:"nowrap"}}>−{$c(d.on?amt:0)}</span>
                    <button onClick={()=>setDiscs(p=>p.filter(x=>x.id!==d.id))} style={{background:"none",border:"none",cursor:"pointer",color:"var(--color-text-tertiary)",fontSize:15,lineHeight:1}}>×</button>
                  </div>
                );
              })}
              <div style={{display:"flex",gap:6,marginTop:6}}>
                <input style={{...s.inp,flex:2,fontSize:12}} placeholder="Label" value={dlbl} onChange={e=>setDlbl(e.target.value)} />
                <input style={{...s.inp,width:52,fontSize:12}} placeholder="%" value={drate} onChange={e=>setDrate(e.target.value)} />
                <button style={s.btn} onClick={addDisc}>+ Add</button>
              </div>
            </div>

            {/* Component fees — full width */}
            <div style={{...s.card,gridColumn:"1/-1"}}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>Component fees</div>
              <table style={s.tbl}>
                <thead><tr>
                  <th style={s.th}>Component</th>
                  <th style={s.th}>Description</th>
                  <th style={s.th}>Status</th>
                  <th style={s.thR}>Amount</th>
                </tr></thead>
                <tbody>
                  {[
                    {n:"Platform fee",          d:"Annual software license",             cond:effVol>=50000?`Waived (>${$n(50000)} studies)`:null,  amt:pfee},
                    {n:"Implementation",         d:"TDCS deployment, up to 20 hrs",      cond:effVol>=50000?"Waived":null,                           amt:impl},
                    {n:`App onboarding ×${nApps}`,d:"$3K/app, waived if >15K studies/app",cond:afee===0?"Waived":null,                              amt:afee},
                    {n:"User training",           d:"Remote/onsite for physicians",       cond:"Included",                                            amt:0},
                    {n:"AI orchestration",        d:"Study routing & insights delivery",  cond:"Included",                                            amt:0},
                    {n:"Smart companion (Snapp)", d:"Desktop app, up to 3 users",         cond:"Included",                                            amt:0},
                    {n:"Customer support",        d:"Per MSA, incl. software updates",   cond:"Included",                                            amt:0},
                  ].map(r => (
                    <tr key={r.n}>
                      <td style={{...s.td,fontWeight:500,fontSize:12,whiteSpace:"nowrap"}}>{r.n}</td>
                      <td style={{...s.td,fontSize:11,color:"var(--color-text-secondary)"}}>{r.d}</td>
                      <td style={s.td}><span style={{fontSize:11,color:r.amt===0?"var(--color-text-success)":"var(--color-text-warning)"}}>{r.cond||"Applies"}</span></td>
                      <td style={{...s.tdR,fontWeight:r.amt>0?500:400,color:r.amt>0?"var(--color-text-warning)":"var(--color-text-tertiary)"}}>
                        {r.amt>0 ? $c(r.amt) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Price summary — full width */}
            <div style={{...s.card,gridColumn:"1/-1",background:"var(--color-background-secondary)"}}>
              <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:10}}>Price summary</div>
              {[
                {lbl:"Total credits",           val:$n(totCr),         hi:false,neg:false,dim:false},
                {lbl:"Credit price",            val:`$${crPr.toFixed(4)}/credit`, hi:false,neg:false,dim:true},
                {lbl:curPlan.name,              val:$c(planAmt),       hi:false,neg:false,dim:false,bold:true},
                ...dLines.map(d=>({lbl:`  ${d.lbl} (${d.rate}%)`,val:`−${$c(d.amt)}`,hi:false,neg:true,dim:false})),
                {lbl:"After discounts",         val:$c(afterDisc),     hi:false,neg:false,dim:false},
                ...(compTotal>0?[{lbl:"Components",val:$c(compTotal),hi:false,neg:false,dim:false}]:[]),
              ].map((r,i) => (
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"5px 0",borderBottom:"0.5px solid var(--color-border-tertiary)"}}>
                  <span style={{fontSize:12,color:r.dim?"var(--color-text-secondary)":"var(--color-text-primary)"}}>{r.lbl}</span>
                  <span style={{fontFamily:"var(--font-mono)",fontSize:12,fontWeight:r.bold?500:400,color:r.neg?"var(--color-text-danger)":r.dim?"var(--color-text-secondary)":"var(--color-text-primary)"}}>{r.val}</span>
                </div>
              ))}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",paddingTop:10}}>
                <span style={{fontSize:14,fontWeight:500}}>Total (annual)</span>
                <span style={{fontSize:20,fontWeight:500,fontFamily:"var(--font-mono)",color:"var(--color-text-success)"}}>{$c(grand)}</span>
              </div>
            </div>

            {/* Quote output — full width */}
            <div style={{...s.card,gridColumn:"1/-1"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <div style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)",textTransform:"uppercase",letterSpacing:0.5}}>Quote text</div>
                <button style={{...s.btn,background:copied?"var(--color-background-success)":"var(--color-background-secondary)",color:copied?"var(--color-text-success)":"var(--color-text-primary)",transition:"all 0.2s"}} onClick={copyQuote}>
                  {copied ? "✓ Copied!" : "Copy to clipboard"}
                </button>
              </div>
              <pre style={{background:"var(--color-background-tertiary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:"var(--border-radius-md)",padding:"10px 12px",fontSize:11,fontFamily:"var(--font-mono)",whiteSpace:"pre-wrap",margin:0,lineHeight:1.7,color:"var(--color-text-primary)",overflowX:"auto"}}>
                {buildQuote()}
              </pre>
            </div>

          </div>
        )}
      </div>

      {/* ── Summary bar ─────────────────────────────────── */}
      {totCr > 0 && (
        <div style={s.bar}>
          {[
            {lbl:"Credits",       val:$n(totCr)},
            {lbl:"$/credit",      val:`$${crPr.toFixed(3)}`},
            {lbl:curPlan.name,    val:$c(planAmt)},
            {lbl:"After discounts",val:$c(afterDisc)},
            {lbl:"Grand total",   val:$c(grand), hi:true},
          ].flatMap((m,i) => [
            i > 0 ? <div key={"sep"+i} style={s.sep} /> : null,
            <div key={m.lbl} style={{display:"flex",flexDirection:"column",gap:1}}>
              <span style={s.mLbl}>{m.lbl}</span>
              <span style={{...s.mVal,color:m.hi?"var(--color-text-success)":"var(--color-text-primary)"}}>{m.val}</span>
            </div>
          ]).filter(Boolean)}
          <span style={{marginLeft:"auto",fontSize:11,color:"var(--color-text-tertiary)"}}>{nApps} use case{nApps!==1?"s":""}</span>
        </div>
      )}

    </div>
  );
}
