from pathlib import Path
import re

from playwright.sync_api import Page, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = ROOT / "docs" / "screenshots"
URL = "http://localhost:8083"


def save(page: Page, name: str) -> None:
    SCREENSHOTS.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(SCREENSHOTS / name), full_page=True)


def parse_operation(page: Page) -> int:
    body = page.locator("body").inner_text()
    match = None

    for line in body.splitlines():
        match = re.fullmatch(r"\s*(\d+)\s+([+\-/x])\s+(\d+)\s*", line)
        if match:
            break

    if not match:
        raise RuntimeError(f"No operation found in page text:\n{body[:500]}")

    left = int(match.group(1))
    operator = match.group(2)
    right = int(match.group(3))

    if operator == "+":
        return left + right
    if operator == "-":
        return left - right
    if operator == "x":
        return left * right
    return left // right


def start_round(page: Page, mode_label: str | None = None) -> None:
    page.goto(URL)
    page.get_by_text("Cálculo mental").first.wait_for(timeout=30000)

    if mode_label:
        page.get_by_text(mode_label, exact=True).click(force=True)

    page.get_by_text("-", exact=True).click()
    page.get_by_text("Iniciar", exact=True).click()
    page.get_by_text("Salir", exact=True).wait_for(timeout=15000)


def play_classic_round(page: Page) -> None:
    for _ in range(5):
        answer = parse_operation(page)
        page.get_by_placeholder("Resultado").fill(str(answer))
        page.get_by_text("Responder", exact=True).click()

        try:
            page.get_by_text("Resultado", exact=True).wait_for(timeout=1200)
            return
        except Exception:
            page.wait_for_timeout(800)

    page.get_by_text("Resultado", exact=True).wait_for(timeout=5000)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 390, "height": 900})

    page.goto(URL)
    page.get_by_text("Cálculo mental").first.wait_for(timeout=30000)
    save(page, "01-configuracion.png")

    start_round(page)
    save(page, "02-modo-clasico.png")
    play_classic_round(page)
    save(page, "03-resultados-ronda.png")

    page.get_by_text("Ver historial", exact=True).click()
    page.get_by_text("Estadísticas", exact=True).first.wait_for(timeout=15000)
    save(page, "04-historial-estadisticas.png")

    start_round(page, "Verdadero / falso")
    save(page, "05-modo-verdadero-falso.png")

    start_round(page, "Multiple choice")
    save(page, "06-modo-multiple-choice.png")

    start_round(page, "Contra reloj")
    save(page, "07-modo-contra-reloj.png")

    browser.close()
