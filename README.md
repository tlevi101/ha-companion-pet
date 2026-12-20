# Companion Pet for Home Assistant

A small pixel art pet that lives on your dashboard: a barn owl or a husky. It sleeps at night, waves when you walk in, holds an umbrella when rain is coming, and says whatever your automations tell it to.

![Animations of the barn owl, playing side by side](docs/animations.png)

![The same animations with the husky](docs/husky.png)

The pet knows nothing about your home. It comes with its own entities, your automations set them, and the card draws the result. That way it works with any sensor you have.

- **Light.** Sprites are drawn on a 64×70 pixel canvas, a few times per second (about ten while it rains), and not at all while the card is off screen. No animation library, no build step, about 115 kB of plain JavaScript.
- **Any screen size.** The card scales in whole pixels and puts the speech bubble beside or above the pet, depending on the space. Works in sections, masonry and panel views, on phones and wall tablets.
- **In sync.** Timing happens in Home Assistant, so every screen shows the same thing.

Requires Home Assistant 2026.11 or newer.

<!-- ha-marketplace:exclude-start -->

## Installation

1. Go to **Settings** > **Marketplace**, choose **Add from link** and enter `https://github.com/tlevi101/ha-companion-pet`. This needs a GitHub account connected to the Marketplace.
2. Install **Companion Pet**.

To install by hand, copy `custom_components/companion_pet` into the `custom_components` folder of your configuration and restart Home Assistant.

<!-- ha-marketplace:exclude-end -->

## Setup

1. Go to **Settings** > **Devices & services** > **Add integration**, choose **Companion Pet**, pick a barn owl or a husky and give it a name. You can add more than one.
2. Edit a dashboard and add the **Companion Pet** card. It is registered automatically, there is no resource to add.

## Entities

For a pet called *Owl*. Entity IDs depend on the name and on the language of your system.

| Entity | What it does |
| --- | --- |
| `select.owl_animation` | What the owl is doing, see [Animations](#animations) |
| `number.owl_animation_duration` | Seconds the next animation lasts. `0` means until it is changed |
| `text.owl_message` | The text in the speech bubble. Empty means no bubble |
| `number.owl_message_duration` | Seconds the next message lasts. `0` means until it is changed |
| `text.owl_personality` | What the pet is like, in at most 255 characters. Nothing happens with it by itself: use it in the prompt when [AI writes the messages](#let-ai-do-the-talking) |
| `switch.owl_umbrella`, `switch.owl_scarf`, `switch.owl_sunglasses` | Accessories, which go with any animation and with each other. While the umbrella is out, it rains |

![The owl and the husky with an umbrella, a scarf, sunglasses, and all three](docs/accessories.png)

When something with a duration ends, the owl goes back to the last animation or message that had none. So it can wave for five seconds and then carry on sleeping.

## Animations

In the order of the pictures at the top. What they are for is only an idea: the pet does whatever your automations set.

| Animation | What the pet does | When, for example |
| --- | --- | --- |
| `idle` | Looks around and blinks | Nothing is going on |
| `sleep` | Sleeps, the husky curled up | Night |
| `wave` | Waves | Someone walks in |
| `happy` | Jumps for joy | You stroke it, or something went well |
| `love` | Holds up a beating heart | Someone you love gets home |
| `celebrate` | Wears a party hat and brings a cake | Birthdays |
| `thinking` | Ponders, with a thought bubble | An [AI task](#let-ai-do-the-talking) is running |
| `coffee` | Sips from a hot mug | Morning |
| `check_watch` | Taps its watch | Time to leave |
| `shopping` | Carries a bag of groceries | You leave home and the shopping list is not empty |
| `travel` | Waves goodbye with a suitcase | There is a trip in the calendar |
| `hot` | Pants and fans itself in the sun | A heat wave, or a warm room |
| `cold` | Shivers in the snow | Frost, or a cold room |
| `thunderstorm` | Covers its ears or curls up while lightning strikes | A storm in the forecast |
| `full_moon` | Hoots or howls at the moon | The [Moon](https://www.home-assistant.io/integrations/moon/) integration says `full_moon` |
| `open_window` | Opens a window | High CO₂ |
| `ice_pack` | Cools its aching head | Migraine weather |
| `vacuum` | Rides a robot vacuum | Yours is cleaning |
| `low_battery` | Nods off under an empty battery | Your phone or a sensor runs low |
| `repair` | Puts on a hard hat and takes a wrench | An update is available, or a device is offline |
| `alert` | Is startled | Something needs attention right away |

The rest is the daily life of the pet. Nothing has to happen for these: play one now and then, in any order you like. Both pets are in the last two, whichever of them plays it.

![The daily life of the barn owl](docs/routine.png)

![The daily life of the husky](docs/husky-routine.png)

| Animation | What the pet does | When, for example |
| --- | --- | --- |
| `stretch` | Stretches with a big yawn | Getting up |
| `exercise` | Lifts a barbell | Morning, or your own workout |
| `brush_teeth` | Brushes its teeth until it foams | Morning and evening |
| `groom` | Combs itself in front of a mirror | Before you leave home |
| `eat` | Eats a muffin, the husky a bowl of food | Mealtimes |
| `phone_support` | Takes calls with a headset and a laptop | Working hours, or while you are in a call |
| `coding` | Writes code with its glasses on | Working hours |
| `play` | Throws a paper plane, the husky heads a ball | Afternoon |
| `music` | Plays the guitar and sings | Music is playing |
| `video_game` | Shoots at space invaders | Afternoon, or your console is on |
| `movie` | Watches a movie in 3D with popcorn | The TV is on |
| `read` | Reads a book | A quiet evening |
| `bath` | Sits in a bubble bath with a rubber duck | Evening |
| `bedtime` | Yawns in a nightcap, with a candle | Before `sleep` |
| `cuddle` | The husky hugs the owl | Everybody is home |
| `cuddle_sleep` | The husky sleeps curled around the owl | Night |

## Actions

Automations usually want a duration just for one animation or message. These actions take it directly, so there is no need to change the number entities back and forth.

```yaml
action: companion_pet.say
target:
  entity_id: text.owl_message
data:
  message: Dinner is ready!
  duration: 20
```

```yaml
action: companion_pet.play_animation
target:
  entity_id: select.owl_animation
data:
  animation: happy
  duration: 5
```

Both can target the device instead of the entity. Without `duration`, the number entity decides. Messages hold up to 255 characters, and `companion_pet.say` cuts off the rest. Up to about 120 read well on a phone.

## Example automations

Replace the entities with your own.

### Say hello

```yaml
alias: "Owl: say hello"
triggers:
  - trigger: occupancy.detected
    target:
      entity_id: binary_sensor.kitchen_occupancy
conditions:
  - condition: time
    after: "06:00:00"
    before: "22:30:00"
actions:
  - action: companion_pet.play_animation
    target:
      entity_id: select.owl_animation
    data:
      animation: wave
      duration: 5
```

### Mood

Let one automation decide about everything that lasts, in order of importance. Separate automations would keep overwriting each other.

```yaml
alias: "Owl: mood"
mode: restart
triggers:
  - trigger: homeassistant
    event: start
  - trigger: time
    at:
      - "06:30:00"
      - "22:30:00"
  - trigger: state
    entity_id: binary_sensor.migraine_risk
  - trigger: numeric_state
    entity_id: sensor.living_room_co2
    above: 1200
  - trigger: numeric_state
    entity_id: sensor.living_room_co2
    below: 1200
actions:
  - choose:
      - conditions:
          - condition: time
            after: "22:30:00"
            before: "06:30:00"
        sequence:
          - action: companion_pet.play_animation
            target:
              entity_id: select.owl_animation
            data:
              animation: sleep
              duration: 0
      - conditions:
          - condition: numeric_state
            entity_id: sensor.living_room_co2
            above: 1200
        sequence:
          - action: companion_pet.play_animation
            target:
              entity_id: select.owl_animation
            data:
              animation: open_window
              duration: 0
      - conditions:
          - condition: state
            entity_id: binary_sensor.migraine_risk
            state: "on"
        sequence:
          - action: companion_pet.play_animation
            target:
              entity_id: select.owl_animation
            data:
              animation: ice_pack
              duration: 0
    default:
      - action: companion_pet.play_animation
        target:
          entity_id: select.owl_animation
        data:
          animation: idle
          duration: 0
```

### Dress for the weather

```yaml
alias: "Owl: dress for the weather"
triggers:
  - trigger: homeassistant
    event: start
  - trigger: time_pattern
    minutes: 0
actions:
  - action: weather.get_forecasts
    target:
      entity_id: weather.home
    data:
      type: hourly
    response_variable: response
  - variables:
      forecast: "{{ response['weather.home'].forecast[:12] }}"
      wear:
        umbrella: >
          {{ forecast | selectattr('condition', 'in',
             ['rainy', 'pouring', 'lightning-rainy', 'snowy-rainy'])
             | list | count > 0 }}
        scarf: "{{ forecast | map(attribute='temperature') | min < 8 }}"
        sunglasses: "{{ is_state('weather.home', 'sunny') }}"
  - repeat:
      for_each:
        - umbrella
        - scarf
        - sunglasses
      sequence:
        - action: "switch.turn_{{ 'on' if wear[repeat.item] else 'off' }}"
          target:
            entity_id: "switch.owl_{{ repeat.item }}"
```

### Let AI do the talking

Needs an [AI Task](https://www.home-assistant.io/integrations/ai_task/) entity. Describe the pet in its personality, for example "A wise but sleepy barn owl who loves puns", and every automation that writes its messages can use the same description.

```yaml
alias: "Owl: hourly thought"
triggers:
  - trigger: time_pattern
    minutes: 0
conditions:
  - condition: time
    after: "06:30:00"
    before: "22:30:00"
actions:
  - action: companion_pet.play_animation
    target:
      entity_id: select.owl_animation
    data:
      animation: thinking
      duration: 60
  - action: ai_task.generate_data
    data:
      task_name: Owl message
      instructions: >
        You are a pet living on a wall tablet. This is what you are like:
        {{ states('text.owl_personality') }}
        Stay in character and say one useful or kind sentence of at most
        120 characters, without quotes or emoji.
        It is {{ now().strftime('%A %H:%M') }}. The weather is
        {{ states('weather.home') }},
        {{ state_attr('weather.home', 'temperature') }} degrees.
    response_variable: thought
  - action: companion_pet.say
    target:
      entity_id: text.owl_message
    data:
      message: "{{ thought.data }}"
      duration: 0
  - action: companion_pet.play_animation
    target:
      entity_id: select.owl_animation
    data:
      animation: happy
      duration: 4
```

The owl thinks until the answer is there, for at most a minute, is happy about it for a few seconds, and then goes back to what it was doing.

## Notification icons

The pet can also appear in phone notifications. The integration serves a small transparent picture of every animation, which the Home Assistant app shows next to the text:

```yaml
action: notify.mobile_app_my_phone
data:
  message: The bus leaves in five minutes
  data:
    icon_url: /companion_pet/icons/check_watch.png
```

The address is `/companion_pet/icons/<animation>.png`. Add what the pet wears in this order, leaving out what it does not: `<animation>+scarf+sunglasses+umbrella.png`, for example `wave+umbrella.png`. In `/companion_pet/icons/glow/` the same pictures have a soft light around the pet. These show the barn owl; the husky is in `/companion_pet/icons/husky/` and `/companion_pet/icons/husky/glow/`. These addresses stay the same in every version.

## Card options

Everything can be set in the visual editor.

```yaml
type: custom:companion-pet-card
entity: select.owl_animation
transparent: true
tap_action:
  action: navigate
  navigation_path: /lovelace/weather
```

| Option | Default | |
| --- | --- | --- |
| `entity` | the first pet | The animation entity of the pet |
| `transparent` | `false` | Leave out the card background |
| `motion` | `auto` | `auto` shows still images if the device asks for reduced motion, `always` moves regardless |
| `tap_action` | stroke the pet | Any [action](https://www.home-assistant.io/dashboards/actions/) |

The colors of the speech bubble can be set in a theme with `companion-pet-bubble-background` and `companion-pet-bubble-color`.

On a wall display you may want the rest of the interface calm but the pet alive. Turn on reduced motion (or remove animations) on the device and set `motion: always` on the card.

## Development

```sh
npm test                                              # sprites and animations
pip install -r requirements_test.txt && pytest        # integration
node tools/render.mjs sheet sheet.png 6 wave scarf    # look at the frames
npm run assets                                        # redraw all icons and previews
```

The sprites are text, see [`barn-owl.js`](custom_components/companion_pet/www/barn-owl.js). Another character needs a file of the same shape, an entry in `CHARACTERS` in [`stage.js`](custom_components/companion_pet/www/stage.js) and in `const.py`, and a name in the translations.

## License

[MIT](LICENSE)
