let subjects = [];

const noteTypes = [
  { name: 'Autoevaluación', weight: 0.1 },
  { name: 'Trabajos', weight: 0.3 },
  { name: 'Parcial', weight: 0.6 },
];

function addSubject() {
  const nameInput = document.getElementById('subjectName');
  const name = nameInput.value.trim();

  if (!name) {
    nameInput.classList.add('error');
    setTimeout(() => nameInput.classList.remove('error'), 1000);
    return;
  }

  subjects.push({
    name: name,
    cortes: [{ notas: [0, 0, 0] }, { notas: [0, 0, 0] }, { notas: [0, 0, 0] }],
  });

  nameInput.value = '';
  renderSubjects();
  calculateFinalResults();
}

function deleteSubject(index) {
  if (confirm('¿Estás seguro de que quieres eliminar esta materia?')) {
    subjects.splice(index, 1);
    renderSubjects();
    calculateFinalResults();
  }
}

function updateNote(subjectIndex, corteIndex, noteIndex, value) {
  const numValue = parseFloat(value) || 0;
  if (numValue < 0 || numValue > 5) {
    alert('La nota debe estar entre 0 y 5');
    renderSubjects();
    return;
  }
  subjects[subjectIndex].cortes[corteIndex].notas[noteIndex] = numValue;
  calculateFinalResults();
  renderSubjects();
}

function getPercentage(note) {
  return ((note / 5) * 100).toFixed(1);
}

function calculateCorteAverage(corte) {
  let weightedSum = 0;
  for (let i = 0; i < corte.notas.length; i++) {
    weightedSum += corte.notas[i] * noteTypes[i].weight;
  }
  return weightedSum;
}

function calculateSubjectAverage(subject) {
  const corteAverages = subject.cortes.map((corte) =>
    calculateCorteAverage(corte)
  );
  const sum = corteAverages.reduce((acc, avg) => acc + avg, 0);
  return sum / 3;
}

function renderSubjects() {
  const subjectsList = document.getElementById('subjectsList');
  const clearBtn = document.getElementById('clearBtn');

  if (subjects.length === 0) {
    subjectsList.innerHTML =
      '<div class="empty-state">📝 No hay materias agregadas<br>Comienza agregando una materia</div>';
    clearBtn.style.display = 'none';
    return;
  }

  clearBtn.style.display = 'block';

  subjectsList.innerHTML = subjects
    .map((subject, subjectIndex) => {
      const average = calculateSubjectAverage(subject);
      const status = average >= 3 ? 'aprobado' : 'reprobado';
      const statusText = average >= 3 ? '✓ Aprobado' : '✗ Reprobado';

      return `
                    <div class="subject-card">
                        <div class="subject-header">
                            <div>
                                <span class="subject-name">${
                                  subject.name
                                }</span>
                                <span class="status-indicator status-${status}">${statusText}</span>
                            </div>
                            <div style="display: flex; gap: 15px; align-items: center;">
                                <span class="subject-average">${average.toFixed(
                                  2
                                )} <span style="font-size: 16px;">(${getPercentage(
        average
      )}%)</span></span>
                                <button class="btn-delete" onclick="deleteSubject(${subjectIndex})">✕</button>
                            </div>
                        </div>
                        
                        <div class="cortes-container">
                            ${subject.cortes
                              .map(
                                (corte, corteIndex) => `
                                <div class="corte-card">
                                    <div class="corte-title">Corte ${
                                      corteIndex + 1
                                    }</div>
                                    ${corte.notas
                                      .map(
                                        (nota, noteIndex) => `
                                        <div class="note-group">
                                            <div class="note-label">
                                                <span>${
                                                  noteTypes[noteIndex].name
                                                }</span>
                                                <span class="note-weight">${(
                                                  noteTypes[noteIndex].weight *
                                                  100
                                                ).toFixed(0)}%</span>
                                            </div>
                                            <input 
                                                type="number" 
                                                class="note-input" 
                                                value="${nota}" 
                                                min="0" 
                                                max="5" 
                                                step="0.1"
                                                placeholder="0.0 - 5.0"
                                                onchange="updateNote(${subjectIndex}, ${corteIndex}, ${noteIndex}, this.value)"
                                            >
                                            <div class="note-percentage">${getPercentage(
                                              nota
                                            )}%</div>
                                        </div>
                                    `
                                      )
                                      .join('')}
                                    <div class="corte-average">
                                        Promedio: ${calculateCorteAverage(
                                          corte
                                        ).toFixed(2)} (${getPercentage(
                                  calculateCorteAverage(corte)
                                )}%)
                                    </div>
                                </div>
                            `
                              )
                              .join('')}
                        </div>
                    </div>
                `;
    })
    .join('');
}

function calculateFinalResults() {
  const resultsDiv = document.getElementById('finalResults');

  if (subjects.length === 0) {
    resultsDiv.innerHTML = '';
    return;
  }

  const totalAverage =
    subjects.reduce(
      (sum, subject) => sum + calculateSubjectAverage(subject),
      0
    ) / subjects.length;

  const approvedCount = subjects.filter(
    (subject) => calculateSubjectAverage(subject) >= 3
  ).length;

  resultsDiv.innerHTML = `
                <div class="final-results">
                    <h2>📊 Resultados Generales</h2>
                    <div class="final-average">${totalAverage.toFixed(2)}</div>
                    <p style="font-size: 18px; opacity: 0.9;">${getPercentage(
                      totalAverage
                    )}%</p>
                    <p style="font-size: 18px; margin-top: 10px;">
                        Materias aprobadas: ${approvedCount} de ${
    subjects.length
  }
                    </p>
                </div>
            `;
}

function clearAll() {
  if (
    confirm('¿Estás seguro de que quieres borrar todas las materias y notas?')
  ) {
    subjects = [];
    renderSubjects();
    calculateFinalResults();
  }
}

// Permitir agregar materia con Enter
document
  .getElementById('subjectName')
  .addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
      addSubject();
    }
  });

// Inicializar
renderSubjects();
