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

function create(ctx, state, pids) {
}

function render(ctx, state, pids) {
    Texture.create("Background")
    .texture("jsblock:assets/thomson_east_coast_line/background.png")
    .size(pids.width, pids.height)
    .draw(ctx);

    let date = new Date()
    let minutes = date.getMinutes()
    let hours = date.getHours()
    let ampm = hours >= 12 ? 'PM' : 'AM'
    let hours12 = hours % 12 || 12
    let time = hours12.toString().padStart(2, '0') + ":" + minutes.toString().padStart(2, '0') + " " + ampm

    Text.create("date")
        .text(time)
        .centerAlign()
        .scale(0.6)
        .pos(pids.width - 10, 0.5)
        .color(0xFFFFFF)
        .size(32, 10)
        .scaleXY()
        .draw(ctx);

    if (pids.getTargetPlatformIds().length == 4) {
        let arrivalList = []
        for (let x = 0; x < 64; x++) {
            let arrival = pids.arrivals().get(x);
            if (arrival != null) {
                let addArrival = true
                for (let y = 0; y < arrivalList.length; y++) {
                    if (
                        arrivalList[y].routeNumber == arrival.routeNumber() &&
                        arrivalList[y].platform == arrival.platform().name &&
                        arrivalList[y].routeColor == arrival.routeColor() &&
                        arrivalList[y].destination == arrival.destination()
                    ) {
                        addArrival = false
                        if (arrivalList[y].secondETA == null) {
                            arrivalList[y].secondETA = arrival.arrivalTime()
                        }
                        break
                    }
                }

                if (addArrival === true) {
                    arrivalList.push({
                        "routeNumber": arrival.routeNumber(),
                        "platform": arrival.platform().name,
                        "routeColor": arrival.routeColor(),
                        "destination": arrival.destination(),
                        "firstETA": arrival.arrivalTime(),
                        "secondETA": null
                    })
                }
            }
        }

        arrivalList.sort((a, b) => {
            const platformA = String(a["platform"]);
            const platformB = String(b["platform"]);
            const numA = parseInt(platformA);
            const numB = parseInt(platformB);
            let platformCompare;
            if (!isNaN(numA) && !isNaN(numB) && numA !== numB) {
                platformCompare = numA - numB;
            } else {
                platformCompare = platformA.localeCompare(platformB);
            }
            if (platformCompare === 0) {
                return String(a["routeNumber"]).localeCompare(String(b["routeNumber"]));
            }
            return platformCompare;
        });

        for (let x = 0; x < 4; x++) {
            let arrival = arrivalList[x];
            let rowY = 12 + (x * 17)
            if (arrival != null) {
                Text.create("Arrival platform")
                    .text(arrival.platform)
                    .color(0xFFFFFF)
                    .pos(3, rowY - 0.5)
                    .size(11, 10)
                    .scaleXY()
                    .scale(0.75)
                    .draw(ctx);

                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                    .pos(13, rowY - 1)
                    .size(14, 8)
                    .draw(ctx);

                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                    .pos(13.75, rowY - 0.5)
                    .size(12.5, 7)
                    .color(arrival.routeColor)
                    .draw(ctx);

                Text.create("Number Text")
                    .text(arrival.routeNumber)
                    .pos(19.5, rowY)
                    .size(23, 10)
                    .scaleXY()
                    .centerAlign()
                    .color(isDark(arrival.routeColor) ? 0xFFFFFF : 0x000000)
                    .scale(0.6)
                    .draw(ctx);

                Text.create("Arrival destination")
                    .text(TextUtil.cycleString(arrival.destination))
                    .pos(28, rowY - 0.5)
                    .size(72, 10)
                    .scaleXY()
                    .color(0xFFFFFF)
                    .scale(0.75)
                    .draw(ctx);

                let eta = (arrival.firstETA - Date.now()) / 60000;
                if (eta < 0.5) {
                    eta = 0
                }
                Text.create("Arrival ETA")
                    .text(Math.round(eta) + " min")
                    .color(0xFFFFFF)
                    .pos(pids.width - 25, rowY - 0.5)
                    .size(23, 10)
                    .scaleXY()
                    .rightAlign()
                    .scale(0.75)
                    .draw(ctx);

                eta = (arrival.secondETA - Date.now()) / 60000;
                if (eta < 0.5) {
                    eta = 0
                }
                Text.create("Arrival ETA")
                    .text(Math.round(eta) + " min")
                    .color(0xFFFFFF)
                    .pos(pids.width - 4, rowY - 0.5)
                    .size(23, 10)
                    .scaleXY()
                    .rightAlign()
                    .scale(0.75)
                    .draw(ctx);
            }
        }

        Texture.create("arrival_first Circle Colored")
            .texture("jsblock:assets/general/long_quad_full.png")
            .pos(0, 40)
            .size(pids.width, 0.3)
            .zOrder(1)
            .draw(ctx);
    } else {
        let platform;
        if (pids.arrivals().get(0) != null) {
            platform = pids.arrivals().get(0).platformName()
        } else {
            platform = "-"
        }

        Text.create("platform")
            .pos(1, 0.5)
            .text("Platform " + platform)
            .size(42, 10)
            .scaleXY()
            .scale(0.6)
            .color(0xFFFFFF)
            .draw(ctx)

        let arrival_first = pids.arrivals().get(0);
        if (arrival_first != null) {
            let eta = (arrival_first.arrivalTime() - Date.now()) / 60000;
            if (eta < 0.5) {
                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                    .pos(pids.width / 2 - 15, 15)
                    .size(30, 17)
                    .draw(ctx);

                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                    .pos(pids.width / 2 - 14.25, 15.5)
                    .size(28.5, 16)
                    .color(arrival_first.routeColor())
                    .draw(ctx);

                Text.create("Number Text")
                    .text(arrival_first.routeNumber())
                    .pos(pids.width / 2, 16)
                    .size(23, 12)
                    .scaleXY()
                    .centerAlign()
                    .color(isDark(arrival_first.routeColor()) ? 0xFFFFFF : 0x000000)
                    .scale(1.3)
                    .draw(ctx);

                Text.create("Arrival destination")
                    .text(TextUtil.cycleString(arrival_first.destination()))
                    .pos(pids.width / 2, 35)
                    .size(72, 12)
                    .scaleXY()
                    .centerAlign()
                    .color(0xFFFFFF)
                    .scale(1.3)
                    .draw(ctx);

                let arrival_second = pids.arrivals().get(1);
                if (arrival_second != null) {
                    Text.create("Next Train")
                        .text("Next Train")
                        .color(0xFFFFFF)
                        .pos(1, 65)
                        .size(19, 10)
                        .scaleXY()
                        .scale(0.75)
                        .draw(ctx);

                    Texture.create("arrival_first Circle Colored")
                        .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                        .pos(18.5, 64.25)
                        .size(15, 8)
                        .draw(ctx);

                    Texture.create("arrival_first Circle Colored")
                        .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                        .pos(19.25, 64.75)
                        .size(13.5, 7)
                        .color(arrival_second.routeColor())
                        .draw(ctx);

                    Text.create("Number Text")
                        .text(arrival_second.routeNumber())
                        .pos(26, 65.5)
                        .size(17, 10)
                        .scaleXY()
                        .centerAlign()
                        .color(isDark(arrival_second.routeColor()) ? 0xFFFFFF : 0x000000)
                        .scale(0.6)
                        .draw(ctx);

                    Text.create("Arrival destination")
                        .text(TextUtil.cycleString(arrival_second.destination()))
                        .pos(36, 65.5)
                        .size(115, 10)
                        .scaleXY()
                        .color(0xFFFFFF)
                        .scale(0.6)
                        .draw(ctx);

                    eta = (arrival_second.arrivalTime() - Date.now()) / 60000;
                    Text.create("Arrival ETA")
                        .text(Math.round(eta) + " min")
                        .color(0xFFFFFF)
                        .pos(pids.width - 1, 65.5)
                        .size(30, 10)
                        .scaleXY()
                        .rightAlign()
                        .scale(0.6)
                        .draw(ctx);
                }

                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/general/long_quad_full.png")
                    .pos(27, 0)
                    .size(0.3, 6.5)
                    .zOrder(1)
                    .draw(ctx);

                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/general/long_quad_full.png")
                    .pos(0, 62)
                    .size(pids.width, 0.3)
                    .zOrder(1)
                    .draw(ctx);
            } else {
                for (let i = 0; i < 2; i++) {
                    let rowY = 12 + (i * 33);
                    let arrival = pids.arrivals().get(i);
                    if (arrival != null) {
                        Texture.create("arrival_first Circle Colored")
                            .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                            .pos(1, rowY - 1)
                            .size(25, 14)
                            .draw(ctx);

                        Texture.create("arrival_first Circle Colored")
                            .texture("jsblock:assets/thomson_east_coast_line/long_circle_full.png")
                            .pos(1.75, rowY - 0.5)
                            .size(23.5, 13)
                            .color(arrival.routeColor())
                            .draw(ctx);

                        Text.create("Number Text")
                            .text(arrival.routeNumber())
                            .pos(14, rowY)
                            .size(23, 12)
                            .scaleXY()
                            .centerAlign()
                            .color(isDark(arrival.routeColor()) ? 0xFFFFFF : 0x000000)
                            .scale(1.1)
                            .draw(ctx);

                        Text.create("Arrival destination")
                            .text(TextUtil.cycleString(arrival.destination()))
                            .pos(2, rowY + 14)
                            .size(72, 12)
                            .scaleXY()
                            .color(0xFFFFFF)
                            .scale(1.15)
                            .draw(ctx);

                        eta = (arrival.arrivalTime() - Date.now()) / 60000;
                        Text.create("Arrival ETA")
                            .text(Math.round(eta))
                            .color(0xFFFFFF)
                            .pos(pids.width - 9, rowY - 3)
                            .size(11, 12)
                            .scaleXY()
                            .centerAlign()
                            .scale(2.0)
                            .draw(ctx);

                        Text.create("Arrival ETA")
                            .text("min")
                            .color(0xFFFFFF)
                            .pos(pids.width - 9, rowY + 16.5)
                            .size(32, 8)
                            .scaleXY()
                            .centerAlign()
                            .draw(ctx);
                    }
                }

                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/general/long_quad_full.png")
                    .pos(27, 0)
                    .size(0.3, 6.5)
                    .draw(ctx);

                Texture.create("arrival_first Circle Colored")
                    .texture("jsblock:assets/general/long_quad_full.png")
                    .pos(0, 40)
                    .size(pids.width, 0.3)
                    .draw(ctx);
            }
        }
    }
}

function dispose(ctx, state, pids) {
}