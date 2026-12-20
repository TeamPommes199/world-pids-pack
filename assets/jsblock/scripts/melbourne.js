include(Resources.id("jsblock:scripts/pids_util.js"));

function isDark(hexColor) {
    const r = (hexColor >> 16) & 0xff;
    const g = (hexColor >> 8) & 0xff;
    const b = hexColor & 0xff;

    const hsp = Math.sqrt(
        0.299 * (r * r) +
        0.587 * (g * g) +
        0.114 * (b * b)
    );

    return hsp < 150;
}

function convertAMPM(input = new Date(), sec = true) {
    let date = new Date(input)
    let seconds = date.getSeconds()
    let minutes = date.getMinutes()
    let hours = date.getHours()
    let ampm = hours >= 12 ? 'pm' : 'am'
    let hours12 = hours % 12 || 12

    if (sec) {
        return hours12.toString().padStart(2, '0') + ":" + minutes.toString().padStart(2, '0') + ":" + seconds.toString().padStart(2, '0') + " " + ampm
    } else {
        return hours12.toString().padStart(2, '0') + ":" + minutes.toString().padStart(2, '0') + ampm
    }
}

function create(ctx, state, pids) {
}

function render(ctx, state, pids) {
    let time = convertAMPM()

    if (pids.getTargetPlatformIds().length <= 1) {
        Texture.create("Background")
            .texture("jsblock:assets/melbourne/single_platform.png")
            .size(pids.width, pids.height)
            .zOrder(0)
            .draw(ctx);

        Text.create("Clock")
            .text(time)
            .pos(116.5, 65)
            .scale(0.45)
            .centerAlign()
            .color(0x000000)
            .zOrder(1)
            .draw(ctx);

        let arrival_first = pids.arrivals().get(0);
        if (arrival_first != null) {
            Texture.create("colored")
                .texture("jsblock:assets/general/long_quad_full.png")
                .size(pids.width, 3)
                .color(arrival_first.routeColor())
                .zOrder(1)
                .draw(ctx);

            Text.create("arrival_first destination")
                .text(TextUtil.cycleString(arrival_first.destination()))
                .pos(32, 5)
                .size(85, 10)
                .scale(0.8)
                .scaleXY()
                .color(0x000000)
                .zOrder(1)
                .draw(ctx);

            if (pids.station() && arrival_first.route()) {
                let stationClean = pids.station().getName().normalize("NFC").trim();
                let stops = arrival_first.route().getPlatforms().toArray().map(p => p.stationName);
                let currentIndex = stops.findIndex(s => s.normalize("NFC").trim() === stationClean);
                let nextStops = stops.slice(currentIndex);

                for (let line = 0; line < nextStops.length; line++) {
                    let stop = nextStops[line].normalize("NFC").trim().replace("|", " ");
                    let posX = 5.5 + 126 / Math.ceil((nextStops.length / 7)) * (Math.ceil((line + 1) / 7) - 1);

                    Text.create("stop_line_" + line)
                        .text(stop)
                        .pos(posX, 23 + 4 * (line % 7))
                        .size(126 / Math.ceil((nextStops.length / 7)) / 0.375, 10)
                        .scaleXY()
                        .scale(0.375)
                        .color(0x000000)
                        .zOrder(2)
                        .draw(ctx);

                    Texture.create("colored_" + line)
                        .texture("jsblock:assets/general/long_quad_full.png")
                        .size(0.75, 0.4)
                        .pos(posX - 1.4, 24.5 + 4 * (line % 7))
                        .color(arrival_first.routeColor())
                        .zOrder(1)
                        .draw(ctx);

                    if (line === 0) {
                        Texture.create("colored_" + line)
                            .texture("jsblock:assets/general/long_quad_full.png")
                            .size(stop.length * 2.25, 3.75)
                            .pos(posX - 0.4, 22.75 + 4 * (line % 7))
                            .color(arrival_first.routeColor())
                            .zOrder(1)
                            .draw(ctx);
                    } else if (line + 1 === nextStops.length) {
                        Texture.create("colored_" + line)
                            .texture("jsblock:assets/general/long_quad_full.png")
                            .size(2, 0.4)
                            .pos(posX - 2.65, 24.5 + 4 * (line % 7))
                            .color(arrival_first.routeColor())
                            .zOrder(1)
                            .draw(ctx);
                    }
                }

                for (let line = 0; line < Math.ceil(nextStops.length / 7); line++) {
                    let posX = 3.5 + 126 / Math.ceil(nextStops.length / 7) * line;

                    Texture.create("colored_" + line)
                        .texture("jsblock:assets/general/long_quad_full.png")
                        .size(0.6, 4 * Math.min(7, nextStops.length - line * 7) + (line === Math.ceil(nextStops.length / 7) - 1 ? 1.275 : 4))
                        .pos(posX, 19.625)
                        .color(arrival_first.routeColor())
                        .zOrder(1)
                        .draw(ctx);
                }
            }

            let eta = (arrival_first.departureTime() - Date.now()) / 60000;
            let time = convertAMPM(arrival_first.departureTime(), false);

            if (eta < 0.5) {
                eta = "NOW"
            } else {
                eta = Math.round(eta) + " min"
            }

            Text.create("Arrival Time")
                .text(time)
                .color(0x000000)
                .pos(4.5, 5.5)
                .scale(0.75)
                .size(33, 10)
                .scaleXY()
                .zOrder(1)
                .draw(ctx);

            Text.create("Arrival ETA")
                .text(eta)
                .color(0xffffff)
                .pos(120.25, 5.5)
                .scale(0.7)
                .size(30, 10)
                .scaleXY()
                .centerAlign()
                .zOrder(1)
                .draw(ctx);

            Text.create("Arrival stops all")
                .text("Stops all")
                .color(0x000000)
                .pos(4.5, 14)
                .scale(0.5)
                .size(33, 10)
                .scaleXY()
                .zOrder(1)
                .draw(ctx);
        }

        for (let i = 0; i < 2; i++) {
            let arrival = pids.arrivals().get(i + 1)
            let posY = 62 + 6.25 * i
            if (arrival != null) {
                Texture.create("colored")
                    .texture("jsblock:assets/general/long_quad_full.png")
                    .size(0.6, 4.5)
                    .pos(3, posY - 0.65)
                    .color(arrival.routeColor())
                    .zOrder(1)
                    .draw(ctx);

                Text.create("arrival destination")
                    .text(TextUtil.cycleString(arrival.destination()))
                    .pos(21, posY)
                    .size(90, 10)
                    .scale(0.35)
                    .scaleXY()
                    .zOrder(1)
                    .color(0x000000)
                    .draw(ctx);

                let eta = (arrival.departureTime() - Date.now()) / 60000;
                let time = convertAMPM(arrival.departureTime(), false);

                if (eta < 0.5) {
                    eta = "NOW"
                } else {
                    eta = Math.round(eta) + " min"
                }

                Text.create("Arrival Time")
                    .text(time)
                    .color(0x000000)
                    .pos(5.5, posY)
                    .scale(0.325)
                    .size(45, 10)
                    .scaleXY()
                    .zOrder(1)
                    .draw(ctx);

                Text.create("arrival ETA")
                    .text(eta)
                    .color(0xffffff)
                    .pos(91, posY + 0.5)
                    .scale(0.35)
                    .size(30, 9)
                    .scaleXY()
                    .centerAlign()
                    .zOrder(1)
                    .draw(ctx);

                Text.create("Arrival stops all")
                    .text("Stops all")
                    .color(0x000000)
                    .pos(56, posY + 0.5)
                    .scale(0.25)
                    .size(80, 10)
                    .scaleXY()
                    .zOrder(1)
                    .draw(ctx);
            }
        }
    } else {
        Texture.create("Background")
            .texture("jsblock:assets/melbourne/multi_platform.png")
            .size(pids.width, pids.height)
            .zOrder(0)
            .draw(ctx);

        for (let i = 0; i < 4; i++) {
            let arrival = pids.arrivals().get(i)
            let posY = 4.5 + 18.5 * i
            if (arrival != null) {
                Texture.create("colored")
                    .texture("jsblock:assets/general/long_quad_full.png")
                    .size(1.5, 16)
                    .pos(3, posY - 2.25)
                    .color(arrival.routeColor())
                    .zOrder(1)
                    .draw(ctx);

                Text.create("arrival destination")
                    .text(TextUtil.cycleString(arrival.destination()))
                    .pos(36, posY)
                    .size(82, 10)
                    .scale(0.7)
                    .scaleXY()
                    .color(0x000000)
                    .zOrder(1)
                    .draw(ctx);

                let eta = (arrival.departureTime() - Date.now()) / 60000;
                let time = convertAMPM(arrival.departureTime(), false);

                if (eta < 0.5) {
                    eta = "NOW"
                } else {
                    eta = Math.round(eta) + " min"
                }

                Text.create("Arrival Time")
                    .text(time)
                    .color(0x000000)
                    .pos(6.5, posY)
                    .scale(0.7)
                    .size(45, 10)
                    .scaleXY()
                    .zOrder(1)
                    .draw(ctx);

                Text.create("arrival ETA")
                    .text(eta)
                    .color(0xffffff)
                    .pos(120, posY + 0.5)
                    .scale(0.7)
                    .size(30, 9)
                    .scaleXY()
                    .centerAlign()
                    .draw(ctx);

                Texture.create("platform")
                    .texture("jsblock:assets/general/long_quad_full.png")
                    .size(10.5, 7.75)
                    .pos(95.75, posY - 1.2)
                    .color(arrival.routeColor())
                    .zOrder(1)
                    .draw(ctx);

                Text.create("arrival platformName")
                    .text(arrival.platformName())
                    .color(isDark(arrival.routeColor()) ? 0xFFFFFF : 0x000000)
                    .pos(101.5, posY + 0.5)
                    .scale(0.7)
                    .size(12, 9)
                    .scaleXY()
                    .centerAlign()
                    .draw(ctx);

                Text.create("Arrival stops all")
                    .text("Stops All")
                    .color(0x000000)
                    .pos(6.5, posY + 7.5)
                    .scale(0.4)
                    .size(80, 10)
                    .scaleXY()
                    .zOrder(1)
                    .draw(ctx);
            }
        }
    }
}

function dispose(ctx, state, pids) {
}