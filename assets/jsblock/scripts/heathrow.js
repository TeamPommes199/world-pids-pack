include(Resources.id("jsblock:scripts/pids_util.js"));

function create(ctx, state, pids) {
}

function render(ctx, state, pids) {
    Texture.create("Background")
        .texture("jsblock:assets/elizabeth_line/heathrow.png")
        .size(pids.width, pids.height)
        .draw(ctx);

    let date = new Date;
    let seconds = date.getSeconds();
    let minutes = date.getMinutes();
    let hours = date.getHours();
    let time = hours.toString().padStart(2, '0') + ":" + minutes.toString().padStart(2, '0')

    Text.create("Clock")
        .text(time)
        .color(0xffffff)
        .pos(pids.width - 9.5, 3)
        .scale(0.9)
        .rightAlign()
        .draw(ctx);

    Text.create("Clock seconds")
        .text(seconds.toString().padStart(2, '0'))
        .color(0xffffff)
        .pos(pids.width - 9.25, 3)
        .scale(0.45)
        .leftAlign()
        .draw(ctx);

    let arrival_first = pids.arrivals().get(0);
    if (arrival_first != null) {
        Texture.create("Background")
            .texture("jsblock:assets/elizabeth_line/logo.png")
            .size(15, 15)
            .pos(6, 9)
            .color(arrival_first.routeColor())
            .draw(ctx);

        Text.create("arrival_first Number Text")
            .text(arrival_first.routeNumber())
            .pos(13.5, 15.75)
            .size(65, 10)
            .scale(0.2)
            .centerAlign()
            .scaleXY()
            .color(0xffffff)
            .draw(ctx);

        Text.create("arrival_first destination")
            .text(TextUtil.cycleString(arrival_first.destination()))
            .pos(27, 13.5)
            .size(125, 24)
            .marquee(12)
            .scale(0.9)
            .color(0x000000)
            .draw(ctx);

        let eta = Math.round((arrival_first.departureTime() - Date.now()) / 60000)

        if (eta < 0.5) {
            eta = "Ready to depart"
        } else {
            eta = eta + " min"
        }

        Text.create("arrival_first ETA")
            .text(eta)
            .color(0x3333ff)
            .pos(27, 5)
            .scale(0.75)
            .size(85, 10)
            .scaleXY()
            .draw(ctx);

        if (pids.station() && arrival_first.route()) {
            let stops = arrival_first.route().getPlatforms().toArray().map((platform) => platform.stationName);
            let stationClean = pids.station().getName().normalize("NFC").trim();
            let i = stops.findIndex(s => s.normalize("NFC").trim() === stationClean) + 1
            let stop_text = ""

            for (i = i; i < stops.length; i++) {
                stop_text += stops[i].replace("|", " ")
                if (i !== stops.length - 1) {
                    stop_text += ", "
                }
            }

            Text.create("arrival_first stops")
                .text("Calling at:")
                .pos(27, 24)
                .size(40, 10)
                .scale(0.5)
                .color(0x000000)
                .draw(ctx);

            Text.create("arrival_first stops")
                .text(stop_text)
                .pos(53, 24)
                .size(250, 10)
                .scale(0.5)
                .marquee(15)
                .color(0x000000)
                .draw(ctx);
        }
    }

    let next_arrival = date.getSeconds() % 30
    if (next_arrival < 10) {
        next_arrival = 1
    } else if (next_arrival >= 10 && next_arrival < 20) {
        next_arrival = 2
    } else {
        next_arrival = 3
    }

    let arrival = pids.arrivals().get(next_arrival)
    if (arrival == null || next_arrival > 3) {
        next_arrival = 1
    }

    if (arrival != null) {
        let arrival_text
        if (next_arrival === 3) {
            arrival_text = "4th"
        } else if (next_arrival === 2) {
            arrival_text = "3rd"
        } else {
            arrival_text = "2nd"
        }

        Text.create("arrival destination")
            .text(arrival_text + " service")
            .pos(5, 36.75)
            .size(175, 24)
            .scale(0.35)
            .color(0xffffff)
            .draw(ctx);

        Texture.create("Background")
            .texture("jsblock:assets/elizabeth_line/logo.png")
            .size(11.25, 11.25)
            .pos(7, 43)
            .color(arrival.routeColor())
            .draw(ctx);

        Text.create("arrival Number Text")
            .text(arrival.routeNumber())
            .pos(12.75, 48)
            .size(65, 10)
            .scale(0.15)
            .centerAlign()
            .scaleXY()
            .color(0xffffff)
            .draw(ctx);

        Text.create("arrival destination")
            .text(TextUtil.cycleString(arrival.destination()))
            .pos(27, 46.5)
            .size(175, 24)
            .scale(0.65)
            .marquee(12)
            .color(0x000000)
            .draw(ctx);

        let eta = Math.round((arrival.departureTime() - Date.now()) / 60000)

        if (eta < 0.5) {
            eta = "Ready to depart"
        } else {
            eta = eta + " min"
        }

        Text.create("arrival ETA")
            .text(eta)
            .color(0x3333ff)
            .pos(pids.width - 8, 46.5)
            .size(85, 10)
            .scale(0.65)
            .rightAlign()
            .scaleXY()
            .draw(ctx);
    }
}

function dispose(ctx, state, pids) {}