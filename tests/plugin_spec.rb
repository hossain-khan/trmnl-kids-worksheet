# frozen_string_literal: true

require 'json'

# RSpec tests for Kids Math Worksheet (K-2).
# Run with `./bin/trmnlp test --report report`
RSpec.describe 'Kids Math Worksheet' do
  let(:content_bank) do
    JSON.parse(File.read(File.expand_path('../data/content-bank.json', __dir__)))
  end

  let(:mocks) do
    {
      'https://hossain-khan.github.io/trmnl-kids-worksheet/data/content-bank.json' => {
        json: content_bank
      }
    }
  end

  let(:now) { '2026-11-30T13:00:00Z' }

  let(:custom_fields) do
    {
      'grade_level' => 'g1',
      'focus_topics' => [],
      'show_fun_fact' => 'true',
      'show_answers' => 'false',
      'child_name' => ''
    }
  end

  # Publishable recipe checks across OG 1-bit/2-bit (md), TRMNL X (lg), portrait, dark mode,
  # API failures, all grade_level/focus_topics/boolean options, cut text, ink, and transform limits.
  it_behaves_like 'a publishable recipe'

  describe 'transform generator' do
    %w[k g1 g2 mixed].each do |grade|
      it "generates a complete worksheet for grade_level=#{grade}" do
        run = trmnl.transform(now:, mocks:, custom_fields: custom_fields.merge('grade_level' => grade))
        expect(run.error).to be_nil
        expect(run).to stay_within_serverless_limits
        expect(run.data['has_data']).to eq(true)
        expect(run.data['featured']['prompt']).not_to be_empty
        expect(run.data['featured']['answer']).not_to be_empty
        expect(run.data['warmups'].size).to eq(4)
        expect(run.data['warmups'].map { it['prompt'] }.uniq.size).to eq(4)
        expect(run.data['fun_fact']).not_to be_empty
      end
    end

    %w[counting add_sub patterns time word_problems shapes].each do |topic|
      it "focuses cleanly on topic=#{topic}" do
        run = trmnl.transform(now:, mocks:, custom_fields: custom_fields.merge('focus_topics' => [topic]))
        expect(run.error).to be_nil
        expect(run.data['featured']['prompt']).not_to be_empty
        expect(run.data['warmups'].size).to eq(4)
      end
    end

    it 'falls back gracefully when the remote content bank returns 500' do
      run = trmnl.transform(now:, mocks: { '*' => { status: 500, body: '' } }, custom_fields:)
      expect(run.error).to be_nil
      expect(run.data['has_data']).to eq(true)
      expect(run.data['fun_fact']).not_to be_empty
      expect(run.data['warmups'].size).to eq(4)
    end
  end

  describe 'layout rendering across small, medium, and large devices' do
    {
      'small (amazon_kindle_2024)' => 'amazon_kindle_2024',
      'medium (og_png)' => 'og_png',
      'large (TRMNL X / v2)' => 'v2'
    }.each do |label, device|
      %w[full half_horizontal half_vertical quadrant].each do |view|
        it "renders #{view} on #{label} without overflow or problems" do
          screen = trmnl.render(view:, device:, now:, mocks:, custom_fields:)
          expect(screen).to have_no_overflow
          expect(screen).to have_no_problems
        end
      end
    end

    it 'shows the subtle answer key only when show_answers is enabled' do
      hidden = trmnl.render(view: 'full', now:, mocks:, custom_fields: custom_fields.merge('show_answers' => 'false'))
      shown = trmnl.render(view: 'full', now:, mocks:, custom_fields: custom_fields.merge('show_answers' => 'true'))
      expect(hidden).not_to have_text('Answers:')
      expect(shown).to have_text('Answers:')
      expect(shown).to have_no_overflow
    end

    it 'personalizes the title bar with child_name' do
      screen = trmnl.render(view: 'full', now:, mocks:, custom_fields: custom_fields.merge('child_name' => 'Maya'))
      expect(screen).to have_text("Maya's Math Board")
      expect(screen).to have_no_overflow
    end

    it 'renders cleanly at large text scale without overflow' do
      screen = trmnl.render(view: 'full', text_scale: 'large', now:, mocks:, custom_fields:)
      expect(screen).to have_no_overflow
      expect(screen).to have_no_problems
    end
  end

  # Question-type gallery: every featured topic on OG (md) and TRMNL X (lg) across all views.
  # Renders feed README previews and whitespace analysis (see assets/demo/topics/).
  describe 'question type gallery' do
    %w[og_png v2].each do |device|
      %w[counting add_sub patterns time word_problems shapes].each do |topic|
        %w[full half_horizontal half_vertical quadrant].each do |view|
          it "gallery #{device} #{view} topic=#{topic}" do
            fields = custom_fields.merge('focus_topics' => [topic])
            screen = trmnl.render(view:, device:, now:, mocks:, custom_fields: fields)
            expect(screen).to have_no_cut_text
            expect(screen).to have_no_overflow
            expect(screen).to have_no_problems
          end
        end
      end
    end
  end

  # Stress-test plugin states across devices, orientations, and all 4 views.
  # Output is parsed by `scripts/generate-layout-tests-md.js` to build `tests/LAYOUT_TESTS.md`.
  context 'data variation scenarios' do
    let(:long_word_data) do
      content_bank.merge(
        'word_problems' => {
          'g1' => [
            {
              'type' => 'missing', 'a' => 10, 'b' => 20, 'answer' => '10',
              'prompt' => 'Maya has 10 pencils and needs 20 in all. How many more pencils does she need?'
            }
          ]
        }
      )
    end

    scenarios = [
      {
        id: 'empty',
        label: 'Empty / no-data fallback state',
        fields: {},
        variables: { 'has_data' => false },
        transform: false,
        expected_text: 'Ready to Practice'
      },
      {
        id: 'counting_k',
        label: 'Kindergarten counting visual',
        fields: { 'grade_level' => 'k', 'focus_topics' => ['counting'] },
        expected_text: 'Kids Math Worksheet'
      },
      {
        id: 'time_g1',
        label: 'Grade 1 telling time clock visual',
        fields: { 'grade_level' => 'g1', 'focus_topics' => ['time'] },
        expected_text: 'Kids Math Worksheet'
      },
      {
        id: 'long_text',
        label: 'Long word problem & long child name',
        fields: {
          'grade_level' => 'g1',
          'focus_topics' => ['word_problems'],
          'child_name' => 'Maximilian Alexander III'
        },
        data: :long_word_data,
        expected_text: 'pencils'
      },
      {
        id: 'toggled',
        label: 'Answer key on, fun fact off & personalized title',
        fields: {
          'grade_level' => 'g2',
          'focus_topics' => ['add_sub'],
          'show_answers' => 'true',
          'show_fun_fact' => 'false',
          'child_name' => 'Maya'
        },
        expected_text: 'Maya'
      }
    ]

    targets = %w[og_png og_bwry v2 frame]

    scenarios.each do |scenario|
      context "[#{scenario[:id]}] #{scenario[:label]}" do
        targets.each do |device|
          %w[landscape portrait].each do |orientation|
            %w[full half_horizontal half_vertical quadrant].each do |view|
              it "renders on #{device} (#{orientation}, #{view})" do
                render_opts = {
                  view:,
                  device:,
                  orientation:,
                  custom_fields: custom_fields.merge(scenario[:fields]),
                  now:
                }
                render_opts[:variables] = scenario[:variables] if scenario[:variables]
                render_opts[:transform] = false if scenario[:transform] == false
                render_opts[:data] = long_word_data if scenario[:data] == :long_word_data
                render_opts[:palette] = 'color-6a' if device == 'frame'
                render_opts[:palette] = 'color-4bwry' if device == 'og_bwry'
                screen = trmnl.render(**render_opts)
                expect(screen.text.gsub(/\s+/, ' ')).to include(scenario[:expected_text])
                expect(screen).to have_no_cut_text
                expect(screen).to have_no_overflow
                expect(screen).to have_no_problems
              end
            end
          end
        end
      end
    end
  end

  describe 'complete educational content on the display' do
    %w[amazon_kindle_2024 og_png v2].each do |device|
      %i[landscape portrait].each do |orientation|
        %w[full half_horizontal half_vertical quadrant].each do |view|
          it "shows the complete word question on #{device} #{orientation} #{view}" do
            # Longest template, with two-digit operands, rather than a lucky short random question.
            entry = {
              'type' => 'missing', 'a' => 10, 'b' => 20, 'answer' => '10',
              'prompt' => 'Maya has 10 pencils and needs 20 in all. How many more pencils does she need?'
            }
            data = content_bank.merge('word_problems' => { 'g1' => [entry] })
            fields = custom_fields.merge('focus_topics' => ['word_problems'])
            screen = trmnl.render(view:, device:, orientation:, now:, data:, custom_fields: fields)
            expect(screen).to have_text(entry['prompt'])
            expect(screen).to have_no_cut_text
            expect(screen).to have_no_overflow
            expect(screen).to have_no_problems
          end
        end
      end

      it "shows the exact generated answer key on #{device}" do
        fields = custom_fields.merge('show_answers' => 'true')
        generated = trmnl.transform(device:, now:, mocks:, custom_fields: fields)
        screen = trmnl.render(view: 'full', device:, now:, mocks:, custom_fields: fields)
        expect(screen).to have_text("Answers: #{generated.data['answer_summary'].gsub(/\s+/, ' ')}")
        expect(screen).to have_no_cut_text
        expect(screen).to have_no_overflow
      end
    end
  end

end
