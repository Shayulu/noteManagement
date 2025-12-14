<template>
  <div class="ppt-wrap">
    <div class="slides-panel">
      <div class="panel-head">
        <div class="section-title">幻灯片</div>
        <el-button size="small" type="primary" plain @click="addSlide">新增</el-button>
      </div>
      <div class="slides-list">
        <div
          v-for="(s, idx) in slides"
          :key="idx"
          class="slide-item"
          :class="{ active: idx === active }"
          @click="active = idx"
        >
          <div class="muted">第 {{ idx + 1 }} 页</div>
          <div class="title">{{ s.title || '未命名' }}</div>
          <el-button link size="small" type="danger" @click.stop="removeSlide(idx)">删除</el-button>
        </div>
      </div>
    </div>

    <div class="editor-area">
      <div class="form-grid" v-if="current">
        <el-input :model-value="current.title" @input="updateTitle" placeholder="标题" />
        <el-input
          type="textarea"
          :rows="6"
          :model-value="bulletsText"
          @input="updateBullets"
          placeholder="每行一条要点，支持换行"
        />
      </div>
      <div class="reveal-wrap">
        <div ref="revealRef" class="reveal">
          <div class="slides">
            <section v-for="(s, idx) in slides" :key="idx">
              <h3>{{ s.title }}</h3>
              <ul>
                <li v-for="(b, bi) in s.bullets" :key="bi">{{ b }}</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Reveal from 'reveal.js';
import 'reveal.js/dist/reveal.css';
import 'reveal.js/dist/theme/league.css';
import { onMounted, onBeforeUnmount, ref, watch, computed, nextTick } from 'vue';

export default {
  name: 'PptEditorReveal',
  props: { modelValue: { type: Object, required: true } },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const revealRef = ref(null);
    const deck = ref(null);
    const slides = ref(normalize(props.modelValue?.slides));
    const active = ref(0);
    const ready = ref(false); // Reveal 初始化完成后再同步

    const current = computed(() => slides.value[active.value] || null);

    const bulletsText = computed({
      get() {
        const s = slides.value[active.value];
        return s && s.bullets ? s.bullets.join('\n') : '';
      },
      set(val) {
        const s = slides.value[active.value];
        if (!s) return;
        s.bullets = (val || '').split(/\n+/).filter(Boolean);
        syncModel();
      }
    });

    const syncReveal = () => {
      if (!ready.value) return; // 避免初始化前触发
      nextTick(() => {
        if (!deck.value) return;
        try {
          deck.value.sync();
          deck.value.layout();
          const target = Math.min(active.value, slides.value.length - 1);
          deck.value.slide(target < 0 ? 0 : target, 0);
        } catch (err) {
          console.warn('reveal sync failed', err);
        }
      });
    };

    const syncModel = () => {
      emit('update:modelValue', {
        kind: 'ppt',
        slides: slides.value
      });
      syncReveal();
    };

    const addSlide = () => {
      slides.value.push({ title: '新幻灯片', bullets: ['要点'] });
      active.value = slides.value.length - 1;
      syncModel();
    };

    const removeSlide = idx => {
      if (slides.value.length <= 1) return;
      slides.value.splice(idx, 1);
      if (active.value >= slides.value.length) active.value = slides.value.length - 1;
      syncModel();
    };

    const initReveal = () => {
      if (deck.value) {
        syncReveal();
        return;
      }
      deck.value = new Reveal(revealRef.value, {
        embedded: true,
        controls: true,
        progress: true,
        slideNumber: true
      });
      deck.value.on('ready', () => {
        ready.value = true;
        syncReveal();
      });
      deck.value.initialize();
    };

    const updateTitle = val => {
      if (!slides.value[active.value]) return;
      slides.value[active.value].title = val;
      syncModel();
    };

    const updateBullets = val => {
      bulletsText.value = val;
    };

    watch(
      () => props.modelValue,
      val => {
        slides.value = normalize(val?.slides);
        syncReveal();
      },
      { deep: true }
    );

    onMounted(() => {
      nextTick(initReveal);
    });

    onBeforeUnmount(() => {
      try {
        deck.value?.destroy();
      } catch (err) {
        // Swallow teardown errors to avoid runtime crash during navigation
      }
    });

    return { revealRef, slides, active, current, bulletsText, addSlide, removeSlide, updateTitle, updateBullets };
  }
};

function normalize(slides) {
  if (!Array.isArray(slides) || !slides.length) {
    return [
      { title: '欢迎', bullets: ['双击标题编辑', '每行一条要点'] },
      { title: '下一页', bullets: ['支持左右切换预览'] }
    ];
  }
  return slides.map(s => ({ title: s.title || '', bullets: s.bullets || [] }));
}
</script>

<style scoped>
.ppt-wrap { display: grid; grid-template-columns: 260px 1fr; gap: 14px; }
.slides-panel { border: 1px solid var(--border); border-radius: 12px; padding: 10px; background: rgba(255,255,255,0.03); }
.slides-list { display: grid; gap: 8px; max-height: 520px; overflow: auto; }
.slide-item { padding: 8px; border: 1px solid var(--border); border-radius: 10px; cursor: pointer; }
.slide-item.active { border-color: var(--primary); background: rgba(76,201,240,0.12); }
.editor-area { display: grid; gap: 10px; }
.form-grid { display: grid; gap: 8px; }
.reveal-wrap { border: 1px solid var(--border); border-radius: 12px; padding: 10px; background: #111827; }
.reveal { width: 100%; height: 440px; }
.reveal .slides { width: 100%; height: 100%; }
.title { font-weight: 700; color: #e6ecf5; }
</style>
